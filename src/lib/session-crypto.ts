// Edge- and Node-compatible cryptographic session token signing & verification (HMAC-SHA256)

const getSessionSecret = () =>
  process.env.AUTH_SECRET ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "zlaviya-store-hmac-secret-2026-prod-key";

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getHmacKey(usage: KeyUsage[]) {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(getSessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    usage
  );
}

export interface SignedSessionPayload {
  id: string;
  email: string;
  fullName: string;
  role: "SUPER_ADMIN" | "ADMIN" | "CONTENT_MANAGER" | "STAFF";
  roleTitle?: string;
  permissions?: string[];
  exp: number;
}

export async function signSessionToken(
  payload: Omit<SignedSessionPayload, "exp">,
  ttlSeconds = 60 * 60 * 24 * 7
): Promise<string> {
  const fullPayload: SignedSessionPayload = {
    ...payload,
    exp: Date.now() + ttlSeconds * 1000,
  };
  const dataBytes = new TextEncoder().encode(JSON.stringify(fullPayload));
  const dataB64 = toBase64Url(dataBytes);

  const key = await getHmacKey(["sign"]);
  const sigBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(dataB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuf));

  return `${dataB64}.${sigB64}`;
}

export async function verifySessionToken(token?: string | null): Promise<SignedSessionPayload | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [dataB64, sigB64] = parts;
  if (!dataB64 || !sigB64) return null;

  try {
    const key = await getHmacKey(["verify"]);
    const sigBytes = fromBase64Url(sigB64);
    const dataBytes = new TextEncoder().encode(dataB64);

    // Ensure proper ArrayBuffer slice for SubtleCrypto verify
    const sigCopy = new Uint8Array(sigBytes.length);
    sigCopy.set(sigBytes);

    const valid = await crypto.subtle.verify("HMAC", key, sigCopy, dataBytes);
    if (!valid) return null;

    const jsonStr = new TextDecoder().decode(fromBase64Url(dataB64));
    const parsed = JSON.parse(jsonStr) as SignedSessionPayload;

    if (!parsed || typeof parsed.exp !== "number" || parsed.exp < Date.now()) {
      return null;
    }
    if (!parsed.id || !parsed.email || !parsed.role) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
