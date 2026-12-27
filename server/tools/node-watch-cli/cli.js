#!/usr/bin/env node
// node-watch ships as a library only, so this provides the command used by "npm run dev".
import { spawn } from 'node:child_process';
import path from 'node:path';
import watch from 'node-watch';

const script = process.argv[2];

if (!script) {
  console.error('Usage: node-watch <script>');
  process.exit(1);
}

let child;

function start() {
  child = spawn(process.execPath, [script], { stdio: 'inherit' });
}

function restart(event, file) {
  console.log(`Changed: ${file}. Restarting...`);

  if (child.exitCode !== null || child.signalCode !== null) {
    start();
    return;
  }

  // Wait for the old process to exit so the port is free again.
  child.removeAllListeners('exit');
  child.once('exit', start);
  child.kill();
}

function stop() {
  child.kill();
  process.exit();
}

start();
watch(path.dirname(script), { recursive: true, delay: 300 }, restart);

process.on('SIGINT', stop);
process.on('SIGTERM', stop);
