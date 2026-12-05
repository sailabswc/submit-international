const { spawnSync } = require('node:child_process');

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const result = spawnSync(
  npm,
  ['run', 'build', '--prefix', 'submit-international-frontend'],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      VITE_API_URL: 'http://127.0.0.1:5100/api',
    },
  }
);

if (result.error) {
  console.error(result.error);
  process.exit(1);
}
process.exit(result.status ?? 1);
