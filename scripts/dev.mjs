import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const children = [
  spawn(process.execPath,['--watch','src/server.js'],{cwd:fileURLToPath(new URL('../backend/',import.meta.url)),stdio:'inherit'}),
  spawn(process.execPath,[fileURLToPath(new URL('../node_modules/vite/bin/vite.js',import.meta.url))],{cwd:fileURLToPath(new URL('../frontend/',import.meta.url)),stdio:'inherit'})
];
let stopping = false;
function stop(code=0) { if(stopping) return; stopping=true; for(const c of children) c.kill(); process.exitCode=code; }
for(const c of children) { c.on('error', e => { console.error(e); stop(1); }); c.on('exit', code => stop(code || 0)); }
process.on('SIGINT',()=>stop()); process.on('SIGTERM',()=>stop());
