import express from 'express';
import crypto from 'node:crypto';
import {
  createAccount,
  getAccount,
  getAccountsMeta,
  listAccounts,
  reorderAccounts,
  updateAccount
} from '../db.js';
import { decryptString, encryptString } from '../crypto.js';
import { getKey } from '../session.js';
import { asyncHandler } from '../async.js';

export const accountsRouter = express.Router();

function normalize(value) {
  return String(value || '').toLowerCase().trim();
}

function toAccount(row) {
  const key = getKey();
  return {
    id: row.id,
    platform: row.platform,
    accountName: decryptString(key, row.account_name_enc),
    username: decryptString(key, row.username_enc),
    email: decryptString(key, row.email_enc),
    password: decryptString(key, row.password_enc),
    apiKey: decryptString(key, row.api_key_enc),
    notes: decryptString(key, row.notes_enc),
    category: row.category,
    status: row.status,
    tags: row.tags || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function validateInput(body) {
  const platform = String(body.platform || '').trim();
  const category = String(body.category || '').trim();
  const status = String(body.status || '').trim();
  const tags = Array.isArray(body.tags) ? body.tags.map(tag => String(tag).trim()).filter(Boolean) : [];

  if (!platform || !category || !status) return null;
  return { platform, category, status, tags };
}

function encryptedFields(key, body) {
  return {
    account_name_enc: encryptString(key, body.accountName),
    username_enc: encryptString(key, body.username),
    email_enc: encryptString(key, body.email),
    password_enc: encryptString(key, body.password),
    api_key_enc: encryptString(key, body.apiKey),
    notes_enc: encryptString(key, body.notes)
  };
}

accountsRouter.get(
  '/meta',
  asyncHandler(async (_req, res) => {
    res.json(await getAccountsMeta());
  })
);

accountsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const keyword = normalize(req.query.keyword);
    const category = String(req.query.category || '');
    const status = String(req.query.status || '');
    const platform = String(req.query.platform || '');
    const tags = normalize(req.query.tags).split(',').filter(Boolean);

    const accounts = (await listAccounts()).map(toAccount).filter(account => {
      if (keyword) {
        const searchable = [
          account.platform,
          account.accountName,
          account.username,
          account.email,
          account.notes,
          ...account.tags
        ].map(normalize);
        if (!searchable.some(value => value.includes(keyword))) return false;
      }
      if (category && account.category !== category) return false;
      if (status && account.status !== status) return false;
      if (platform && account.platform !== platform) return false;
      if (tags.length > 0 && !tags.some(tag => account.tags.map(normalize).includes(tag))) return false;
      return true;
    });

    res.json({ accounts });
  })
);

accountsRouter.post(
  '/reorder',
  asyncHandler(async (req, res) => {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(value => String(value)) : [];
    if (ids.length === 0) {
      res.status(400).json({ error: 'Missing ids' });
      return;
    }

    await reorderAccounts(ids);
    res.json({ ok: true });
  })
);

accountsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const row = await getAccount(String(req.params.id || ''));
    if (!row) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    res.json({ account: toAccount(row) });
  })
);

accountsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const input = validateInput(body);
    if (!input) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const key = getKey();
    const now = new Date().toISOString();
    const record = await createAccount({
      id: crypto.randomUUID(),
      ...input,
      ...encryptedFields(key, body),
      created_at: now,
      updated_at: now
    });

    res.json({ account: toAccount(record) });
  })
);

accountsRouter.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const input = validateInput(body);
    if (!input) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const key = getKey();
    const record = await updateAccount(String(req.params.id || ''), {
      ...input,
      ...encryptedFields(key, body),
      updated_at: new Date().toISOString()
    });
    if (!record) {
      res.status(404).json({ error: 'Not found' });
      return;
    }

    res.json({ account: toAccount(record) });
  })
);
