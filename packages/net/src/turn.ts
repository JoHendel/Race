/**
 * Free public TURN relay of the Open Relay Project (Metered). It publishes a shared
 * "static auth" secret for the coturn REST scheme: username = "<expiry>:<name>",
 * password = base64(HMAC-SHA1(secret, username)). The relay carries the game traffic when
 * two browsers cannot reach each other directly (school/company Wi-Fi, mobile data) –
 * over TCP/TLS on port 443 it also passes networks that block UDP.
 */
export const OPEN_RELAY_HOST = "staticauth.openrelay.metered.ca";
export const OPEN_RELAY_SECRET = "openrelayprojectsecret";

/** Short-lived TURN credentials for the coturn REST scheme. */
export async function turnRestCredentials(secret: string, name: string, validSeconds: number, now = Date.now()): Promise<{ username: string; credential: string }> {
  const username = `${Math.floor(now / 1000) + validSeconds}:${name}`;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(username)));
  let bin = "";
  for (const b of sig) bin += String.fromCharCode(b);
  return { username, credential: btoa(bin) };
}

/** ICE servers for the public Open Relay: UDP/TCP on 80 and 443, TLS on 443. */
export async function openRelayIceServers(now = Date.now()): Promise<RTCIceServer[]> {
  const { username, credential } = await turnRestCredentials(OPEN_RELAY_SECRET, "apexrush", 6 * 3600, now);
  const h = OPEN_RELAY_HOST;
  return [
    {
      urls: [`turn:${h}:80`, `turn:${h}:80?transport=tcp`, `turn:${h}:443`, `turn:${h}:443?transport=tcp`, `turns:${h}:443?transport=tcp`],
      username,
      credential,
    },
  ];
}
