import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { ScryptOptions } from "node:crypto";

const keyLength = 64;
const scryptOptions: ScryptOptions = { N: 16_384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function deriveKey(password: string, salt: Buffer, options = scryptOptions) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, keyLength, options, (error, key) => {
      if (error) reject(error);
      else resolve(key as Buffer);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt);
  return `scrypt$${scryptOptions.N}$${scryptOptions.r}$${scryptOptions.p}$${salt.toString("hex")}$${key.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [algorithm, nValue, rValue, pValue, saltValue, keyValue, extra] = storedHash.split("$");
  const N = Number(nValue);
  const r = Number(rValue);
  const p = Number(pValue);
  if (
    algorithm !== "scrypt" || extra !== undefined ||
    !Number.isSafeInteger(N) || N < 16_384 || N > 32_768 ||
    r !== 8 || p !== 1 ||
    !/^[a-f0-9]{32}$/i.test(saltValue ?? "") ||
    !/^[a-f0-9]{128}$/i.test(keyValue ?? "")
  ) return false;

  const salt = Buffer.from(saltValue, "hex");
  const expected = Buffer.from(keyValue, "hex");
  const actual = await deriveKey(password, salt, { N, r, p, maxmem: 64 * 1024 * 1024 });
  return timingSafeEqual(actual, expected);
}

const dummyHashPromise = hashPassword(randomBytes(32).toString("hex"));
export async function verifyPasswordOrDummy(password: string, storedHash?: string) {
  if (storedHash) return verifyPassword(password, storedHash);
  await verifyPassword(password, await dummyHashPromise);
  return false;
}

export function normalizeEmail(email: string) {
  return email.trim().normalize("NFKC").toLowerCase();
}

export function normalizeCommercialRegister(value: string) {
  return value
    .trim()
    .normalize("NFKC")
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[\s-]/g, "");
}

export function createSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
