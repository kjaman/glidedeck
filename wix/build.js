// Builds wix/glidedeck-wix.js: engine, styles and element in one file.
// Uses the dev dependencies of the main project, so run `npm install` there first.
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { build, transform } from 'esbuild';
import { compile } from 'sass';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const { version } = JSON.parse(await readFile(here('package.json'), 'utf8'));
const css = compile(here('src/element.scss')).css;
const { code } = await transform(css, { loader: 'css', minify: true });

await build({
  entryPoints: [here('src/element.js')],
  outfile: here('glidedeck-wix.js'),
  bundle: true,
  format: 'iife',
  target: 'es2021',
  minify: true,
  legalComments: 'none',
  banner: { js: `/*! GlideDeck for Wix ${version} | MIT licence */` },
  define: { STYLES: JSON.stringify(code.trim()) },
});

const out = await readFile(here('glidedeck-wix.js'));
console.log(`glidedeck-wix.js  ${(out.length / 1024).toFixed(1)} kB, ${(gzipSync(out).length / 1024).toFixed(1)} kB gzipped`);
