const { spawn } = require('node:child_process');
const path = require('node:path');

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const rootDir = __dirname;

const startProcess = (name, dir, args) => {
  const child = spawn(npmCmd, args, {
    cwd: path.join(rootDir, dir),
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
};

console.log('Starting VerveGoods backend (port 5000) and frontend (port 5173)...');
const server = startProcess('server', 'server', ['run', 'dev']);
const client = startProcess('client', 'client', ['run', 'dev']);

const shutdown = () => {
  server.kill();
  client.kill();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
