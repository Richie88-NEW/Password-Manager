import crypto from 'node:crypto';

function b64(buf) {
  return Buffer.from(buf).toString('base64');
}

function unb64(str) {
  return Buffer.from(str, 'base64');
}

export function newSalt() {
  return b64(crypto.randomBytes(16));
}

export function deriveKey(password, saltB64) {
  const salt = unb64(saltB64);
  return crypto.scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1 });
}

export function keyVerifier(key) {
  return crypto.createHash('sha256').update(key).digest('hex');
}

export function encryptString(key, plaintext) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([cipher.update(String(plaintext || ''), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${b64(iv)}:${b64(tag)}:${b64(ct)}`;
}

export function decryptString(key, payload) {
  if (!payload) return '';
  const raw = String(payload);
  if (!raw.startsWith('v1:')) return raw;
  const [v, ivB64, tagB64, ctB64] = raw.split(':');
  if (v !== 'v1' || !ivB64 || !tagB64 || !ctB64) return '';
  const iv = unb64(ivB64);
  const tag = unb64(tagB64);
  const ct = unb64(ctB64);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  const pt = Buffer.concat([decipher.update(ct), decipher.final()]);
  return pt.toString('utf8');
}

export function newToken() {
  return b64(crypto.randomBytes(32));
}

