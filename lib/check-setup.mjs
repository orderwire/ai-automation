// "npm run check": is this PC ready? Prints one line per check. It never prints a value from .env.
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let failed = false;
const ok = text => console.log(`  ok    ${text}`);
const bad = text => { failed = true; console.log(`  FIX   ${text}`); };

const major = Number(process.versions.node.split('.')[0]);
if (major >= 20) ok(`Node.js ${process.versions.node}`);
else bad(`Node.js ${process.versions.node} is too old: install version 20 or newer`);

if (fs.existsSync(path.join(root, 'node_modules', '@playwright', 'test'))) ok('packages installed');
else bad('packages are not installed: run  npm ci');

const envFile = path.join(root, '.env');
if (!fs.existsSync(envFile)) {
  bad('.env is missing: copy .env.example to .env and fill it in');
} else {
  dotenv.config({ path: envFile, quiet: true });
  const store = (process.env.ML_STORE ?? '').trim().replace(/\/+$/, '');
  if ((process.env.ML_NAME ?? '').trim()) ok('ML_NAME is filled in');
  else bad('ML_NAME is empty in .env: write your first name');
  if (!store) {
    bad('ML_STORE is empty in .env: write your store name');
  } else {
    const url = /^https?:\/\//i.test(store) ? store : `https://${store.toLowerCase()}.menu.live`;
    try {
      const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20_000) });
      if (response.ok) ok(`${url} answers`);
      else bad(`${url} answered ${response.status}: check the store name in ML_STORE, and that the store is live`);
    } catch (error) {
      bad(`${url} did not answer (${error.cause?.code ?? error.name}): check the store name and your connection`);
    }
  }
}

console.log(failed ? '\nNot ready yet: fix the lines marked FIX.' : '\nReady.');
process.exit(failed ? 1 : 0);
