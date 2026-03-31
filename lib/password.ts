import crypto from "node:crypto";

type ScryptParams = {
  N: number;
  r: number;
  p: number;
  keylen: number;
};

const DEFAULT_PARAMS: ScryptParams = {
  N: 16384,
  r: 8,
  p: 1,
  keylen: 64,
};

function b64(buf: Buffer) {
  return buf.toString("base64");
}

function fromB64(value: string) {
  return Buffer.from(value, "base64");
}

export async function hashPassword(plaintext: string) {
  if (typeof plaintext !== "string" || plaintext.length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }

  const salt = crypto.randomBytes(16);
  const { N, r, p, keylen } = DEFAULT_PARAMS;
  const derivedKey = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(plaintext, salt, keylen, { N, r, p }, (err, dk) => {
      if (err) reject(err);
      else resolve(dk as Buffer);
    });
  });

  return `scrypt$${N}$${r}$${p}$${b64(salt)}$${b64(derivedKey)}`;
}

export async function verifyPassword(plaintext: string, stored: string) {
  if (!stored.startsWith("scrypt$")) return false;
  const parts = stored.split("$");
  if (parts.length !== 6) return false;
  const [, NStr, rStr, pStr, saltB64, hashB64] = parts;

  const N = Number(NStr);
  const r = Number(rStr);
  const p = Number(pStr);
  if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p)) return false;

  const salt = fromB64(saltB64);
  const expected = fromB64(hashB64);

  const derivedKey = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(plaintext, salt, expected.length, { N, r, p }, (err, dk) => {
      if (err) reject(err);
      else resolve(dk as Buffer);
    });
  });

  return crypto.timingSafeEqual(derivedKey, expected);
}

