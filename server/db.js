import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { config } from './config.js';

const EMPTY_DATA = Object.freeze({ version: 1, vault: null, accounts: [] });
let writeQueue = Promise.resolve();

function cloneEmptyData() {
  return { version: EMPTY_DATA.version, vault: null, accounts: [] };
}

function normalizeData(data) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.accounts)) {
    throw new Error(`本地数据文件格式无效：${config.dataFile}`);
  }

  return {
    version: 1,
    vault: data.vault && typeof data.vault === 'object' ? data.vault : null,
    accounts: data.accounts
  };
}

async function readData() {
  try {
    const raw = await fs.readFile(config.dataFile, 'utf8');
    return normalizeData(JSON.parse(raw));
  } catch (error) {
    if (error && error.code === 'ENOENT') return cloneEmptyData();
    if (error instanceof SyntaxError) {
      throw new Error(`本地数据文件无法解析：${config.dataFile}`);
    }
    throw error;
  }
}

async function writeData(data) {
  const directory = path.dirname(config.dataFile);
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });

  const temporaryFile = `${config.dataFile}.${process.pid}.${crypto.randomUUID()}.tmp`;
  const contents = `${JSON.stringify(data, null, 2)}\n`;

  await fs.writeFile(temporaryFile, contents, { encoding: 'utf8', mode: 0o600 });

  try {
    await fs.copyFile(config.dataFile, `${config.dataFile}.bak`);
  } catch (error) {
    if (!error || error.code !== 'ENOENT') throw error;
  }

  await fs.rename(temporaryFile, config.dataFile);
  await fs.chmod(config.dataFile, 0o600);
}

function byNewest(a, b) {
  return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
}

function byOrder(a, b) {
  const order = (a.sort_order || 0) - (b.sort_order || 0);
  return order || byNewest(a, b);
}

async function mutate(mutator) {
  const operation = writeQueue.then(async () => {
    const data = await readData();
    const result = await mutator(data);
    await writeData(data);
    return result;
  });

  writeQueue = operation.catch(() => undefined);
  return operation;
}

export async function ensureSchema() {
  await readData();
}

export function getDataFile() {
  return config.dataFile;
}

export async function getVault() {
  const data = await readData();
  return data.vault;
}

export async function initializeVault(vault) {
  return mutate(data => {
    if (data.vault) return false;
    data.vault = vault;
    return true;
  });
}

export async function listAccounts() {
  const data = await readData();
  return [...data.accounts].sort(byOrder);
}

export async function getAccount(id) {
  const data = await readData();
  return data.accounts.find(account => account.id === id) || null;
}

export async function getAccountsMeta() {
  const accounts = await listAccounts();
  const unique = values => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));

  return {
    totalCount: accounts.length,
    categories: unique(accounts.map(account => account.category)),
    platforms: unique(accounts.map(account => account.platform)),
    tags: unique(accounts.flatMap(account => account.tags || [])),
    statuses: unique(accounts.map(account => account.status))
  };
}

export async function createAccount(account) {
  return mutate(data => {
    const nextOrder = data.accounts.reduce((max, item) => Math.max(max, Number(item.sort_order) || 0), 0) + 1;
    const record = { ...account, sort_order: nextOrder };
    data.accounts.push(record);
    return record;
  });
}

export async function updateAccount(id, changes) {
  return mutate(data => {
    const index = data.accounts.findIndex(account => account.id === id);
    if (index === -1) return null;
    data.accounts[index] = { ...data.accounts[index], ...changes, id };
    return data.accounts[index];
  });
}

export async function reorderAccounts(ids) {
  return mutate(data => {
    const positions = new Map(ids.map((id, index) => [id, index + 1]));
    data.accounts = data.accounts.map(account => {
      const sortOrder = positions.get(account.id);
      return sortOrder ? { ...account, sort_order: sortOrder } : account;
    });
    return true;
  });
}
