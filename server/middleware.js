import { getToken, isUnlocked } from './session.js';

export function requireAuth(req, res, next) {
  if (!isUnlocked()) {
    res.status(401).json({ error: 'Vault locked' });
    return;
  }

  const header = req.headers.authorization || '';
  const [, value] = header.split(' ');
  if (!value || value !== getToken()) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

