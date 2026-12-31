import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pluginDir = path.join(root, 'plugins', 'wordpress');
const distDir = path.join(pluginDir, 'dist');
const zipPath = path.join(distDir, 'universal-password-engine.zip');
const stageRoot = path.join(distDir, '_stage');
const stagePluginDir = path.join(stageRoot, 'universal-password-engine');

// Ensure bundled JS assets are synced
const engineJs = path.join(pluginDir, 'assets', 'js', 'upe-engine.js');
if (!fs.existsSync(engineJs)) {
  console.error('Missing plugins/wordpress/assets/js/upe-engine.js. Run sync:wordpress-assets first.');
  process.exit(1);
}

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(stagePluginDir, { recursive: true });

const excludeNames = new Set(['dist', 'tests', 'node_modules', '.DS_Store', 'Thumbs.db']);

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (excludeNames.has(entry.name)) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyDir(pluginDir, stagePluginDir);

if (process.platform === 'win32') {
  const escapedStage = stagePluginDir.replace(/'/g, "''");
  const escapedZip = zipPath.replace(/'/g, "''");
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      `Compress-Archive -Path '${escapedStage}' -DestinationPath '${escapedZip}' -CompressionLevel Optimal -Force`,
    ],
    { stdio: 'inherit' }
  );
} else {
  execFileSync('zip', ['-r', zipPath, 'universal-password-engine'], {
    cwd: stageRoot,
    stdio: 'inherit',
  });
}

fs.rmSync(stageRoot, { recursive: true, force: true });
const stats = fs.statSync(zipPath);
console.log(`Created ${path.relative(root, zipPath)} (${stats.size} bytes)`);
