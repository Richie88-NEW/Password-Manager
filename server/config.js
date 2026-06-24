import os from 'node:os';
import path from 'node:path';

function defaultDataFile() {
  const home = os.homedir();

  if (process.platform === 'darwin') {
    return path.join(home, 'Library', 'Application Support', 'account-manager', 'data.json');
  }

  if (process.platform === 'win32') {
    return path.join(process.env.APPDATA || path.join(home, 'AppData', 'Roaming'), 'account-manager', 'data.json');
  }

  return path.join(process.env.XDG_DATA_HOME || path.join(home, '.local', 'share'), 'account-manager', 'data.json');
}

export const config = {
  port: Number(process.env.PORT || 8787),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  dataFile: path.resolve(process.env.ACCOUNT_MANAGER_DATA_FILE || defaultDataFile())
};
