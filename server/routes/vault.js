import express from 'express';
import crypto from 'node:crypto';
import { getDataFile, getVault, initializeVault } from '../db.js';
import { deriveKey, keyVerifier, newSalt } from '../crypto.js';
import { isUnlocked, lock, unlock, getUnlockedAt } from '../session.js';
import { asyncHandler } from '../async.js';

export const vaultRouter = express.Router();

vaultRouter.get(
  '/status',
  asyncHandler(async (_req, res) => {
    const vault = await getVault();
    const initialized = Boolean(vault);
    res.json({
      initialized,
      unlocked: isUnlocked(),
      unlockedAt: getUnlockedAt() ? getUnlockedAt().toISOString() : null,
      createdAt: initialized ? vault.created_at : null,
      dataFile: getDataFile()
    });
  })
);

vaultRouter.post(
  '/init',
  asyncHandler(async (req, res) => {
    const { password } = req.body || {};
    if (!password || typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ error: 'Password too short' });
      return;
    }

    const salt = newSalt();
    const key = deriveKey(password, salt);
    const initialized = await initializeVault({
      salt,
      verifier: keyVerifier(key),
      created_at: new Date().toISOString()
    });

    if (!initialized) {
      res.status(409).json({ error: 'Vault already initialized' });
      return;
    }

    const token = unlock(key);
    res.json({ token });
  })
);

vaultRouter.post(
  '/unlock',
  asyncHandler(async (req, res) => {
    const { password } = req.body || {};
    if (!password || typeof password !== 'string') {
      res.status(400).json({ error: 'Missing password' });
      return;
    }

    const vault = await getVault();
    if (!vault) {
      res.status(400).json({ error: 'Vault not initialized' });
      return;
    }

    const key = deriveKey(password, vault.salt);
    const verifier = keyVerifier(key);
    const actual = Buffer.from(verifier, 'utf8');
    const expected = Buffer.from(String(vault.verifier), 'utf8');
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
      res.status(401).json({ error: 'Invalid password' });
      return;
    }

    const token = unlock(key);
    res.json({ token });
  })
);

vaultRouter.post(
  '/lock',
  asyncHandler(async (_req, res) => {
    lock();
    res.json({ ok: true });
  })
);
