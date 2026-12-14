import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compileString } from 'sass';

const compile = (source) => compileString(source, { loadPaths: ['.'] }).css;

test('settings reach the output and parts can be left out', () => {
  const css = compile(`@use 'scss' as glidedeck with ($card-width: 321px, $include-card: false);`);
  assert.match(css, /--gd-card-w: 321px/);
  assert.match(css, /\.gd__controls/);
  assert.doesNotMatch(css, /\.gd-card__/);
});

test('theme() writes only what it was given', () => {
  const css = compile(`@use 'scss' as glidedeck; .mine { @include glidedeck.theme($fog: #111); }`);
  assert.match(css, /\.mine \{\s*--gd-fog: #111;\s*\}/);
});
