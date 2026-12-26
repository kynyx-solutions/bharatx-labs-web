// Plain JavaScript so that scripts/admin.mjs can use it too.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const OPTIONS = { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

/** @param {string} password @param {Buffer} salt @returns {Promise<Buffer>} */
const derive = (password, salt) =>
  new Promise((resolve, reject) => scrypt(password.normalize('NFKC'), salt, 32, OPTIONS, (e, key) => (e ? reject(e) : resolve(key))));

export const MIN_PASSWORD = 12;

/** @param {string} password @returns {Promise<string>} */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  return `${salt.toString('base64url')}.${(await derive(password, salt)).toString('base64url')}`;
}

/** @param {string} password @param {string} stored @returns {Promise<boolean>} */
export async function verifyPassword(password, stored) {
  const [salt, key] = stored.split('.').map((p) => Buffer.from(p, 'base64url'));
  return timingSafeEqual(await derive(password, salt), key);
}
