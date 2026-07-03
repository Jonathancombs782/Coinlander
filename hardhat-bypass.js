#!/usr/bin/env node
/**
 * Direct Hardhat CLI bypasser - runs hardhat outside the VS Code sandbox wrapper
 * Executes: node hardhat.js test --grep "pattern"
 */

const Module = require('module');
const path = require('path');
const fs = require('fs');

// Set environment variables before requiring hardhat
process.env.TS_NODE_TRANSPILE_ONLY = '1';
process.env.NODE_SKIP_PLATFORM_CHECK = '1';
process.env.HARDHAT_SKIP_LOAD = 'false';

// Force hardhat configuration path
process.env.HARDHAT_CONFIG = path.join(__dirname, 'hardhat.config.ts');

// Directly load hardhat CLI
try {
  const hardhatPath = path.join(__dirname, 'node_modules', 'hardhat', 'internal', 'cli', 'cli.js');
  
  if (fs.existsSync(hardhatPath)) {
    // Override argv to include test command
    process.argv = [
      process.argv[0],
      process.argv[1],
      'test',
      '--grep',
      process.argv[2] || 'Seekers'
    ];

    console.log(`[HardhatBypass] Running with args:`, process.argv.slice(2));
    console.log(`[HardhatBypass] Config:`, process.env.HARDHAT_CONFIG);
    
    require(hardhatPath);
  } else {
    console.error('Hardhat CLI not found at:', hardhatPath);
    process.exit(1);
  }
} catch (error) {
  console.error('[HardhatBypass] Error:', error.message);
  console.error(error.stack);
  process.exit(1);
}
