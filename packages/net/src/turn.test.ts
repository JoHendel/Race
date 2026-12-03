import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { openRelayIceServers, turnRestCredentials } from "./turn";

describe("TURN REST credentials", () => {
  it("match the coturn scheme (HMAC-SHA1 of the username, base64)", async () => {
    const now = Date.UTC(2026, 11, 3, 12, 0, 0);
    const c = await turnRestCredentials("s3cret", "apexrush", 3600, now);
    expect(c.username).toBe(`${now / 1000 + 3600}:apexrush`);
    expect(c.credential).toBe(createHmac("sha1", "s3cret").update(c.username).digest("base64"));
  });

  it("offers UDP, TCP and TLS on ports 80/443", async () => {
    const [s] = await openRelayIceServers();
    const urls = s!.urls as string[];
    expect(urls.some((u) => u.startsWith("turns:") && u.includes(":443"))).toBe(true);
    expect(urls.some((u) => u.includes("transport=tcp"))).toBe(true);
    expect(s!.username).toMatch(/^\d+:apexrush$/);
  });
});
