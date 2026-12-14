import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { build, transform } from 'esbuild';
import { compile } from 'sass';

const { version } = JSON.parse(await readFile('package.json', 'utf8'));
const banner = `/*! GlideDeck ${version} | MIT licence */`;

await rm('dist', { recursive: true, force: true });
await mkdir('dist');

const shared = { bundle: true, target: 'es2021', banner: { js: banner }, legalComments: 'none' };
await build({ ...shared, entryPoints: ['src/glidedeck.js'], format: 'esm', outfile: 'dist/glidedeck.js' });
await build({ ...shared, entryPoints: ['src/glidedeck.js'], format: 'cjs', outfile: 'dist/glidedeck.cjs' });
await build({ ...shared, entryPoints: ['src/browser.js'], format: 'iife', minify: true, outfile: 'dist/glidedeck.min.js' });

// The wrappers are plain modules next to the engine, so one copy of it is shared.
for (const name of ['react', 'next', 'vue']) {
  await writeFile(`dist/${name}.js`, await readFile(`src/${name}.js`));
}

const { css } = compile('scss/_index.scss');
await writeFile('dist/glidedeck.css', `${banner}\n${css}\n`);
const min = await transform(css, { loader: 'css', minify: true });
await writeFile('dist/glidedeck.min.css', `${banner}\n${min.code}`);

for (const file of ['glidedeck.min.js', 'glidedeck.min.css']) {
  await copyFile(`dist/${file}`, `docs/assets/${file}`); // the docs site is self-contained
  const data = await readFile(`dist/${file}`);
  console.log(`${file}  ${(data.length / 1024).toFixed(1)} kB, ${(gzipSync(data).length / 1024).toFixed(1)} kB gzipped`);
}
