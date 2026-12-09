// @vitest-environment node
import { describe, expect, it, beforeAll, vi } from "vitest";
import { verifyAccessToken } from "../token-verifier";

const SUPABASE_URL = "https://test-project.supabase.co";
const KID = "test-key";
const ALG = { name: "ECDSA", namedCurve: "P-256" } as const;

let projectKeys: CryptoKeyPair;
let attackerKeys: CryptoKeyPair;
let jwksCalls = 0;

const b64url = (data: string | Uint8Array) =>
  Buffer.from(data).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

async function signJwt(payload: Record<string, unknown>, key: CryptoKey): Promise<string> {
  const header = b64url(JSON.stringify({ alg: "ES256", typ: "JWT", kid: KID }));
  const body = b64url(JSON.stringify(payload));
  const sig = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    key,
    new TextEncoder().encode(`${header}.${body}`),
  );
  return `${header}.${body}.${b64url(new Uint8Array(sig))}`;
}

const now = () => Math.floor(Date.now() / 1000);
const validPayload = () => ({ sub: "user-123", phone: "919999999999", email: "", exp: now() + 3600 });

beforeAll(async () => {
  process.env.SUPABASE_URL = SUPABASE_URL;
  process.env.SUPABASE_ANON_KEY = "test-anon-key";

  projectKeys = await crypto.subtle.generateKey(ALG, true, ["sign", "verify"]);
  attackerKeys = await crypto.subtle.generateKey(ALG, true, ["sign", "verify"]);
  const publicJwk = await crypto.subtle.exportKey("jwk", projectKeys.publicKey);

  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url.endsWith("/.well-known/jwks.json")) {
      jwksCalls++;
      return new Response(JSON.stringify({ keys: [{ ...publicJwk, kid: KID, alg: "ES256" }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ code: 401, msg: "invalid JWT" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  });
});

describe("verifyAccessToken with real signed tokens", () => {
  it("accepts a token signed by the project key and returns its claims", async () => {
    const token = await signJwt(validPayload(), projectKeys.privateKey);
    expect(await verifyAccessToken(token)).toEqual({ sub: "user-123", phone: "919999999999", email: "" });
  });

  it("rejects a token whose payload was edited after signing", async () => {
    const token = await signJwt(validPayload(), projectKeys.privateKey);
    const [h, , s] = token.split(".");
    const forgedBody = b64url(JSON.stringify({ ...validPayload(), sub: "victim-id" }));
    expect(await verifyAccessToken(`${h}.${forgedBody}.${s}`)).toBeNull();
  });

  it("rejects a token signed by a different key", async () => {
    const token = await signJwt(validPayload(), attackerKeys.privateKey);
    expect(await verifyAccessToken(token)).toBeNull();
  });

  it("rejects an expired token", async () => {
    const token = await signJwt({ ...validPayload(), exp: now() - 60 }, projectKeys.privateKey);
    expect(await verifyAccessToken(token)).toBeNull();
  });

  it("rejects a token with no exp claim", async () => {
    const { exp: _exp, ...noExp } = validPayload();
    void _exp;
    const token = await signJwt(noExp, projectKeys.privateKey);
    expect(await verifyAccessToken(token)).toBeNull();
  });

  it("rejects the hand-made forged-cookie token", async () => {
    expect(await verifyAccessToken("a.e30.b")).toBeNull();
  });

  it("caches the JWKS instead of fetching it on every request", async () => {
    // Warm the cache so the test does not depend on earlier tests running.
    expect(await verifyAccessToken(await signJwt(validPayload(), projectKeys.privateKey))).not.toBeNull();
    const before = jwksCalls;
    await verifyAccessToken(await signJwt(validPayload(), projectKeys.privateKey));
    await verifyAccessToken(await signJwt(validPayload(), projectKeys.privateKey));
    expect(jwksCalls - before).toBe(0);
  });
});
