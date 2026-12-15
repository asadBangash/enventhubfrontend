/**
 * Production build → push to `hostinger` branch (static files at repo root).
 * On the server: clone or pull that branch into public_html.
 */
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const deployDir = path.join(root, '.hostinger-deploy');
const branch = 'hostinger';

function run(cmd, cwd = root) {
  execSync(cmd, { cwd, stdio: 'inherit', shell: true });
}

function getOriginUrl() {
  const out = execSync('git remote get-url origin', { cwd: root, encoding: 'utf8' }).trim();
  return out;
}

console.log('Building for production (uses .env.production)…');
run('npm run build');

if (!existsSync(path.join(dist, 'index.html'))) {
  console.error('Build failed: dist/index.html missing.');
  process.exit(1);
}

rmSync(deployDir, { recursive: true, force: true });
mkdirSync(deployDir, { recursive: true });
cpSync(dist, deployDir, { recursive: true });

writeFileSync(
  path.join(deployDir, 'DEPLOY_SERVER.txt'),
  'Update site: git pull origin hostinger\n',
  'utf8',
);

run('git init', deployDir);
run(`git checkout -b ${branch}`, deployDir);
run('git add -A', deployDir);

const stamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
try {
  run(`git commit -m "Deploy production build ${stamp}"`, deployDir);
} catch {
  console.log('Nothing new to deploy.');
  process.exit(0);
}

const origin = getOriginUrl();
console.log(`Pushing branch "${branch}" to origin…`);
run(`git push -f "${origin}" ${branch}:${branch}`, deployDir);

console.log('\nDone. On Hostinger (public_html), run:\n  git pull origin hostinger\n');