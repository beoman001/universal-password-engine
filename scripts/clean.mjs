import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const targets = [
  'packages/core/dist',
  'packages/javascript-sdk/dist',
  'packages/web-component/dist',
  'packages/react/dist',
  'packages/vue/dist',
  'apps/demo/dist',
  'apps/documentation/dist',
  'plugins/wordpress/dist',
];

for (const rel of targets) {
  const full = path.join(root, rel);
  if (fs.existsSync(full)) {
    fs.rmSync(full, { recursive: true, force: true });
    console.log(`Removed ${rel}`);
  }
}
