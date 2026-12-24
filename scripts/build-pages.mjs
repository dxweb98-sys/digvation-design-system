import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// shortcut: only Linux x64 glibc (Cloudflare/CI); the lockfile was made on Windows and lacks Rollup's native package (npm/cli#4828). Drop once the lockfile is regenerated on Linux.
if (process.platform === 'linux' && process.arch === 'x64') {
  const { version } = JSON.parse(readFileSync('node_modules/rollup/package.json', 'utf8'));
  execSync(`npm install --no-save --package-lock=false @rollup/rollup-linux-x64-gnu@${version}`, { stdio: 'inherit' });
}
execSync('npm run build', { stdio: 'inherit' });
