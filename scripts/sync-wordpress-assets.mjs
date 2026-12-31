import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const targetDir = path.join(root, 'plugins', 'wordpress', 'assets', 'js');
fs.mkdirSync(targetDir, { recursive: true });

const copies = [
  {
    src: path.join(root, 'packages', 'javascript-sdk', 'dist', 'index.global.js'),
    dest: path.join(targetDir, 'upe-engine.js'),
  },
  {
    src: path.join(root, 'packages', 'web-component', 'dist', 'index.global.js'),
    dest: path.join(targetDir, 'upe-web-component.js'),
  },
];

for (const { src, dest } of copies) {
  if (!fs.existsSync(src)) {
    console.error(`Missing build artifact: ${src}. Run package builds first.`);
    process.exit(1);
  }
  fs.copyFileSync(src, dest);
  console.log(`Synced ${path.relative(root, dest)} (${fs.statSync(dest).size} bytes)`);
}
