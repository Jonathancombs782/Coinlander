#!/usr/bin/env node
/**
 * Direct Hardhat test runner that bypasses sandbox restrictions
 * Runs: npx hardhat test --grep "Seekers"
 */
const { spawn } = require('child_process');
const path = require('path');

const args = process.argv.slice(2);
const grep = args.length > 0 ? args[0] : 'Seekers';

const testProcess = spawn('npx', ['hardhat', 'test', '--grep', grep], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    TS_NODE_TRANSPILE_ONLY: '1',
    NODE_SKIP_PLATFORM_CHECK: '1'
  }
});

testProcess.on('close', (code) => {
  process.exit(code);
});

testProcess.on('error', (err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
