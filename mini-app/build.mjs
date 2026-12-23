import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const outdir = join(root, '../assets/mini-v8');
await build({
  absWorkingDir: root,
  entryPoints: ['main.js', 'ui.css'],
  outdir,
  bundle: true,
  format: 'esm',
  target: ['chrome90','safari14.1','firefox90'],
  external: ['*.avif','*.webp'],
  minify: true,
  charset: 'utf8',
  legalComments: 'none',
});

// The Telegram bridge only runs for Mini App launches.
await build({
  absWorkingDir: root,
  entryPoints: ['bridge.js'],
  outdir,
  bundle: true,
  format: 'iife',
  minify: true,
  target: ['chrome90', 'safari14.1', 'firefox90'],
  legalComments: 'none',
});
