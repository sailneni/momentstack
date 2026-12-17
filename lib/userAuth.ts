/**
 * User auth helpers using Web Crypto (Edge + Node compatible).
 * Token format: base64url(payload) + "." + base64url(hmac)
 */

function b64url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Buffer.from(bytes).toString("base64url");
}

async function hmacSign(data: string, secret: string): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", keyMaterial, new TextEncoder().encode(data));
  return b64url(sig);
}

export const USER_COOKIE = "lk_user_session";
const SESSION_HOURS = 24 * 7; // 7 days

function getSecret(): string {
  const s = process.env.USER_SECRET;
  if (!s) throw new Error("USER_SECRET env var is not set");
  return s;
}

export async function createUserToken(userId: string): Promise<string> {
  const expiry = Date.now() + SESSION_HOURS * 3600 * 1000;
  const payload = `${userId}:${expiry}`;
  const sig = await hmacSign(payload, getSecret());
  return `${b64url(new TextEncoder().encode(payload))}.${sig}`;
}

export async function verifyUserToken(
  token: string
): Promise<{ userId: string } | null> {
  try {
    const [payloadB64, sig] = token.split(".");
    if (!payloadB64 || !sig) return null;
    const payload = Buffer.from(payloadB64, "base64url").toString("utf8");
    const expectedSig = await hmacSign(payload, getSecret());
    if (sig !== expectedSig) return null;
    const [userId, expiryStr] = payload.split(":");
    if (!userId || !expiryStr) return null;
    if (Date.now() > Number(expiryStr)) return null;
    return { userId };
  } catch {
    return null;
  }
}

/** PBKDF2 password hash using Web Crypto (Edge-safe). */
export async function hashPassword(
  password: string,
  salt: string
): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new TextEncoder().encode(salt).buffer as ArrayBuffer, iterations: 100_000, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return Buffer.from(bits).toString("hex");
}

export function generateSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString("hex");
}
