import crypto from 'node:crypto';

let key = null;
let token = null;
let unlockedAt = null;

export function isUnlocked() {
  return Boolean(key && token);
}

export function getKey() {
  if (!key) throw new Error('Locked');
  return key;
}

export function getToken() {
  return token;
}

export function getUnlockedAt() {
  return unlockedAt;
}

export function unlock(newKey) {
  key = newKey;
  token = crypto.randomBytes(32).toString('base64');
  unlockedAt = new Date();
  return token;
}

export function lock() {
  key = null;
  token = null;
  unlockedAt = null;
}

