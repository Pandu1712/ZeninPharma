import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const checks = [
  { label: 'backend/package.json', path: path.join(rootDir, 'backend/package.json') },
  { label: 'frontend/package.json', path: path.join(rootDir, 'frontend/package.json') },
  { label: 'backend/.env.example', path: path.join(rootDir, 'backend/.env.example') },
  { label: 'frontend/.env.example', path: path.join(rootDir, 'frontend/.env.example') },
];

let missing = 0;
for (const item of checks) {
  const exists = fs.existsSync(item.path);
  console.log(`${exists ? 'OK' : 'MISSING'}: ${item.label}`);
  if (!exists) missing += 1;
}

process.exit(missing > 0 ? 1 : 0);
