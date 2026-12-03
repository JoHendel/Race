import { Peer, type DataConnection, type PeerError } from "peerjs";
import type { ClientMessage, HostMessage } from "./protocol";
import type { ClientTransport, HostTransport, SignalingProvider } from "./transport";

const PREFIX = "apexrush-v1-";

/** Free public STUN servers: they only tell each browser its public address. */
export const STUN_SERVERS: RTCIceServer[] = [
  { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"] },
  { urls: "stun:stun.cloudflare.com:3478" },
  { urls: "stun:global.stun.twilio.com:3478" },
];

/** Optional own PeerJS server (e.g. `{ host: "localhost", port: 9000, path: "/", secure: false }` for tests). */
export interface PeerServerOptions {
  host?: string;
  port?: number;
  path?: string;
  secure?: boolean;
}

/** Where a connection attempt currently is – shown to the player while waiting. */
export type ConnectStage = "server" | "room" | "direct";

export interface PeerSignalingOptions {
  server?: PeerServerOptions;
  /** Extra ICE servers (e.g. a TURN relay), fetched when a room is opened or joined. */
  extraIce?: () => Promise<RTCIceServer[]>;
  /** Progress callback for the waiting screen. */
  onStage?: (stage: ConnectStage) => void;
  /** Only use the relay (to test the TURN path). */
  relayOnly?: boolean;
}

/** A connection error with a player-friendly message. */
export class ConnectError extends Error {
  constructor(
    readonly code: "server" | "no-room" | "direct" | "id-taken",
    message: string,
  ) {
    super(message);
  }
}

const SERVER_TIMEOUT = 15_000;
const DIRECT_TIMEOUT = 20_000;

function errorType(err: unknown): string {
  return (err as PeerError<string> | undefined)?.type ?? "";
}

export class PeerSignaling implements SignalingProvider {
  readonly name = "peerjs";

  constructor(private readonly opts: PeerSignalingOptions = {}) {}

  private async iceServers(): Promise<RTCIceServer[]> {
    let extra: RTCIceServer[] = [];
    try {
      extra = (await this.opts.extraIce?.()) ?? [];
    } catch {
      // the relay is optional – direct connections still work for most players
    }
    return [...STUN_SERVERS, ...extra];
  }

  /** Register at the PeerJS server; one retry for flaky server connections. */
  private async openPeer(id?: string): Promise<Peer> {
    const config: RTCConfiguration = { iceServers: await this.iceServers(), iceTransportPolicy: this.opts.relayOnly ? "relay" : "all" };
    const attempt = (): Promise<Peer> =>
      new Promise((resolve, reject) => {
        const opts = { ...this.opts.server, config, debug: 0 as const }; // errors are handled and explained below
        const peer = id ? new Peer(id, opts) : new Peer(opts);
        const timer = setTimeout(() => {
          peer.destroy();
          reject(new ConnectError("server", "Der Vermittlungsserver antwortet nicht."));
        }, SERVER_TIMEOUT);
        peer.on("open", () => {
          clearTimeout(timer);
          resolve(peer);
        });
        peer.on("error", (err) => {
          clearTimeout(timer);
          peer.destroy();
          if (errorType(err) === "unavailable-id") reject(new ConnectError("id-taken", "Dieser Raumcode ist schon vergeben."));
          else reject(new ConnectError("server", "Der Vermittlungsserver ist gerade nicht erreichbar."));
        });
      });
    this.opts.onStage?.("server");
    try {
      return await attempt();
    } catch (e) {
      if (e instanceof ConnectError && e.code === "id-taken") throw e;
      await new Promise((r) => setTimeout(r, 1200));
      return attempt();
    }
  }

  async host(roomCode: string): Promise<HostTransport> {
    const peer = await this.openPeer(PREFIX + roomCode);
    const conns = new Map<string, DataConnection>();
    const join: ((id: string) => void)[] = [];
    const leave: ((id: string) => void)[] = [];
    const message: ((id: string, m: ClientMessage) => void)[] = [];
    peer.on("connection", (conn) => {
      conn.on("open", () => {
        conns.set(conn.peer, conn);
        join.forEach((cb) => cb(conn.peer));
      });
      conn.on("data", (data) => message.forEach((cb) => cb(conn.peer, data as ClientMessage)));
      conn.on("close", () => {
        if (!conns.delete(conn.peer)) return;
        leave.forEach((cb) => cb(conn.peer));
      });
      conn.on("error", () => conn.close());
    });
    // the host stays reachable for new players if the link to the PeerJS server drops
    peer.on("disconnected", () => {
      if (!peer.destroyed) peer.reconnect();
    });
    return {
      onJoin: (cb) => join.push(cb),
      onLeave: (cb) => leave.push(cb),
      onMessage: (cb) => message.push(cb),
      send: (to, msg) => conns.get(to)?.send(msg),
      broadcast: (msg) => conns.forEach((c) => c.send(msg)),
      close: () => peer.destroy(),
    };
  }

  async join(roomCode: string): Promise<ClientTransport> {
    const peer = await this.openPeer();
    this.opts.onStage?.("room");
    const conn = peer.connect(PREFIX + roomCode, { serialization: "json", reliable: true });
    try {
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(directFailure(conn)), DIRECT_TIMEOUT);
        const fail = (e: Error): void => {
          clearTimeout(timer);
          reject(e);
        };
        conn.on("open", () => {
          clearTimeout(timer);
          resolve();
        });
        // as soon as WebRTC starts working on the path, the room exists
        const watch = window.setInterval(() => {
          const pc = conn.peerConnection;
          if (!pc) return;
          this.opts.onStage?.("direct");
          window.clearInterval(watch);
          pc.addEventListener("iceconnectionstatechange", () => {
            if (pc.iceConnectionState === "failed") fail(directFailure(conn));
          });
        }, 100);
        peer.on("error", (err) => {
          window.clearInterval(watch);
          if (errorType(err) === "peer-unavailable") fail(new ConnectError("no-room", `Raum ${roomCode} nicht gefunden – ist der Host noch im Raum?`));
          else fail(new ConnectError("server", "Die Verbindung zum Vermittlungsserver ist abgebrochen."));
        });
      });
    } catch (e) {
      peer.destroy();
      throw e;
    }
    const message: ((m: HostMessage) => void)[] = [];
    const closed: (() => void)[] = [];
    conn.on("data", (data) => message.forEach((cb) => cb(data as HostMessage)));
    conn.on("close", () => closed.forEach((cb) => cb()));
    return {
      onMessage: (cb) => message.push(cb),
      onClose: (cb) => closed.push(cb),
      send: (msg) => conn.send(msg),
      close: () => peer.destroy(),
    };
  }
}

/** The room was found but no direct path between the two networks worked. */
function directFailure(conn: DataConnection): ConnectError {
  const state = conn.peerConnection?.iceConnectionState ?? "new";
  console.warn(`[net] direct connection failed (ICE state: ${state})`);
  return new ConnectError(
    "direct",
    "Keine Direktverbindung zum Host möglich. Das passiert vor allem in Mobilfunk-, Firmen- oder Schulnetzen. Probiert es im selben WLAN oder mit einem anderen Netz.",
  );
}
