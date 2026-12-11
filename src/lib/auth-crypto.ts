// Pure crypto helpers for the admin login (no Next.js imports, so they can be tested directly with Node).
import { createHmac, scrypt, type ScryptOptions } from "node:crypto";

// ───────────── Password (scrypt) ─────────────

export type ParsedHash = { N: number; r: number; p: number; salt: Buffer; key: Buffer };

/** "scrypt:N:r:p:salt:key" with base64url salt and key. `:` not `$`, which .env files would try to expand. */
export function parseHash(h: string): ParsedHash | null {
  const [alg, N, r, p, salt, key] = h.split(":");
  const n = Number(N);
  if (alg !== "scrypt" || !salt || !key) return null;
  if (!Number.isInteger(n) || n < 2 ** 14 || n > 2 ** 20 || (n & (n - 1)) !== 0) return null;
  const parsed = { N: n, r: Number(r), p: Number(p), salt: Buffer.from(salt, "base64url"), key: Buffer.from(key, "base64url") };
  if (!(parsed.r >= 8 && parsed.r <= 32 && parsed.p >= 1 && parsed.p <= 4 && parsed.salt.length >= 16 && parsed.key.length >= 32))
    return null;
  return parsed;
}

export const scryptAsync = (pass: string, salt: Buffer, len: number, opts: ScryptOptions) =>
  new Promise<Buffer>((resolve, reject) => scrypt(pass, salt, len, opts, (e, k) => (e ? reject(e) : resolve(k))));

// ───────────── 2-step codes (TOTP, RFC 6238: 6 digits, 30 seconds, SHA-1, as authenticator apps use) ─────────────

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function base32(s: string) {
  const clean = s.toUpperCase().replace(/[\s=-]/g, "");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const i = B32.indexOf(ch);
    if (i < 0) return null;
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return out.length >= 10 ? Buffer.from(out) : null;
}

export function totpAt(key: Buffer, counter: number) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac("sha1", key).update(msg).digest();
  const o = h[h.length - 1] & 15;
  return ((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).toString().padStart(6, "0");
}
