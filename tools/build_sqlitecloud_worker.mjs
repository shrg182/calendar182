import {build} from 'vite';
import {mkdir} from 'node:fs/promises';
const root = new URL('../prototype/sqlitecloud/', import.meta.url);
await mkdir(new URL('.wrangler/', root), {recursive: true});
await build({configFile: false, build: {target: 'esnext', outDir: new URL('.wrangler/', root).pathname, emptyOutDir: false, minify: false, lib: {entry: new URL('worker.mjs', root).pathname, formats: ['es'], fileName: () => 'worker.js'}}});
console.log('Built prototype/sqlitecloud/.wrangler/worker.js (no credentials embedded).');
