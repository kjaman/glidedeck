import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { mount, wait } from './setup.js';
import { GlideDeck, cubicBezier, effects } from '../dist/glidedeck.js';

let deck;
afterEach(() => {
  deck?.destroy();
  globalThis.reducedMotion = false;
});
const make = (count, options, attrs) => (deck = new GlideDeck(mount(count, attrs), options));
const states = () => deck.slides.map((s) => s.dataset.state);

test('only the active slide is interactive', () => {
  make(3);
  assert.deepEqual(states(), ['active', 'idle', 'idle']);
  assert.deepEqual(deck.slides.map((s) => s.hasAttribute('inert')), [false, true, true]);
  assert.equal(deck.slides[1].getAttribute('aria-label'), '2 of 3');
});

test('next and prev wrap around in a loop', () => {
  make(3, { speed: 0 });
  deck.prev();
  assert.equal(deck.index, 2);
  deck.next().next();
  assert.equal(deck.index, 1);
});

test('a straight deck stops at both ends', () => {
  make(3, { speed: 0, loop: false, arrows: true });
  deck.prev();
  assert.equal(deck.index, 0);
  assert.equal(document.querySelector('[aria-label="Previous slide"]').disabled, true);
  deck.goTo(99);
  assert.equal(deck.index, 2);
  deck.next();
  assert.equal(deck.index, 2);
});

test('two slides rewind, one and zero slides do nothing', () => {
  make(2, { speed: 0 });
  deck.next().next();
  assert.equal(deck.index, 0);
  deck.destroy();
  make(1, { autoplay: 10 });
  assert.equal(deck.next().index, 0);
  assert.equal(document.querySelector('.gd__controls'), null);
  deck.destroy();
  make(0);
  assert.equal(deck.next().index, -1);
});

test('a move animates, then settles on the target', async () => {
  make(3, { speed: 60 });
  const seen = [];
  deck.on('change', (e) => seen.push(['change', e.previous, e.index, e.source]));
  deck.on('settle', (e) => seen.push(['settle', e.index]));
  deck.next();
  assert.equal(deck.index, 1, 'index is the destination straight away');
  await wait(150);
  assert.deepEqual(seen, [['change', 0, 1, 'api'], ['settle', 1]]);
});

test('goTo takes the short way round', () => {
  make(5, { speed: 5000 });
  deck.goTo(4);
  assert.equal(deck._target, -1);
  assert.equal(deck.index, 4);
});

// The promise of the seam: swapping the front card half way is invisible,
// because both masks put their edge on the same line of the stage.
test('the seam is continuous at the half-way point', () => {
  make(3);
  deck._width = 400;
  deck._height = 500;
  const line = (position) => {
    deck._position = position;
    deck._draw();
    const i = deck.slides.findIndex((s) => s.style.getPropertyValue('mask-image').startsWith('linear'));
    const { style } = deck.slides[i];
    const mask = style.getPropertyValue('mask-image');
    const [a, b] = [...mask.matchAll(/50% \+ (-?[\d.]+)px/g)].map((m) => Number(m[1]));
    const x = (Number(style.transform.match(/translate\((-?[\d.]+)%/)[1]) / 100) * 400;
    const scale = Number(style.transform.match(/scale\(([\d.]+)\)/)[1]);
    return { i, at: x + (mask.includes('270deg') ? -1 : 1) * ((a + b) / 2) * scale };
  };
  const before = line(0.4999);
  const after = line(0.5001);
  assert.notEqual(before.i, after.i, 'the front card changes');
  assert.ok(Math.abs(before.at) < 1 && Math.abs(after.at) < 1, `${before.at} / ${after.at}`);
});

// No slide may jump while visible: compare neighbouring frames for each effect.
for (const name of Object.keys(effects)) {
  for (const count of [3, 4, 5, 8]) {
    test(`${name} with ${count} slides has no visible jumps`, () => {
      make(count, { effect: name });
      let last;
      for (let p = 0; p <= count; p += 0.005) {
        deck._position = p;
        deck._draw();
        const now = deck.slides.map((s) => ({
          opacity: Number(s.style.opacity),
          values: [...s.style.transform.matchAll(/-?[\d.]+/g)].map(Number),
        }));
        last?.forEach((was, i) => {
          if (Math.max(was.opacity, now[i].opacity) < 0.02) return;
          // `pass` and `wheel` switch a slide off only while the front card covers it.
          const [x, y] = now[i].values;
          const size = now[i].values.at(-1);
          const covered = Math.max(Math.abs(x), Math.abs(y)) / 100 + size / 2 < 0.5 && size < 0.8;
          assert.ok(covered || Math.abs(was.opacity - now[i].opacity) < 0.08, `opacity jump, slide ${i} at ${p}`);
          was.values.forEach((v, k) => assert.ok(Math.abs(v - now[i].values[k]) < 4, `jump, slide ${i} at ${p.toFixed(3)}: ${v} -> ${now[i].values[k]}`));
        });
        last = now;
      }
    });
  }
}

test('autoplay moves on, pauses, and resumes', async () => {
  make(3, { speed: 0, autoplay: 40 });
  await wait(60);
  assert.equal(deck.index, 1);
  deck.pause();
  await wait(80);
  assert.equal(deck.index, 1);
  deck.play();
  await wait(60);
  assert.equal(deck.index, 2);
});

test('reduced motion: autoplay waits for the user and moves are instant', async () => {
  globalThis.reducedMotion = true;
  make(3, { autoplay: 20 });
  await wait(60);
  assert.equal(deck.index, 0);
  assert.equal(deck.isPlaying, false);
  deck.next();
  assert.equal(deck._position, 1);
});

test('keyboard and dots', () => {
  make(3, { speed: 0 });
  const key = (k) => deck.track.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  key('ArrowRight');
  assert.equal(deck.index, 1);
  key('End');
  assert.equal(deck.index, 2);
  document.querySelectorAll('.gd__dot')[0].click();
  assert.equal(deck.index, 0);
  assert.equal(document.querySelectorAll('.gd__dot')[0].getAttribute('aria-current'), 'true');
});

test('the details panel opens, and closes when the deck moves', () => {
  make(3, { speed: 0 });
  const [slide] = deck.slides;
  const button = slide.querySelector('button');
  button.click();
  assert.ok(slide.hasAttribute('data-open'));
  assert.equal(button.getAttribute('aria-expanded'), 'true');
  deck.next();
  assert.ok(!slide.hasAttribute('data-open'));
});

test('slides added or removed later are picked up, keeping the active one', async () => {
  make(3, { speed: 0, start: 1 });
  const active = deck.slides[1];
  deck.slides[0].remove();
  const extra = document.createElement('article');
  extra.className = 'gd__slide';
  deck.track.append(extra);
  await wait(5);
  assert.equal(deck.count, 3);
  assert.equal(deck.slides[deck.index], active);
  assert.equal(document.querySelectorAll('.gd__dot').length, 3);
});

test('custom effects and update()', () => {
  make(3);
  const flat = (d) => ({ x: d * 2, opacity: Math.abs(d) > 1 ? 0 : 1 });
  deck.update({ effect: flat });
  assert.match(deck.slides[1].style.transform, /translate\(200%/);
  assert.throws(() => deck.update({ effect: 'nope' }), /Unknown effect "nope"/);
});

test('destroy() leaves the markup as it was', () => {
  const root = mount(3);
  const before = root.outerHTML;
  deck = new GlideDeck(root, { arrows: true, autoplay: 1000 });
  deck.next();
  deck.destroy();
  assert.equal(root.outerHTML.replaceAll(' style=""', ''), before);
  assert.equal(GlideDeck.get(root), null);
});

test('init() reads options from the attribute and runs once', () => {
  mount(3, `data-glidedeck='{"effect":"fan","start":2}'`);
  [deck] = GlideDeck.init();
  assert.equal(deck.index, 2);
  assert.equal(deck.root.dataset.effect, 'fan');
  assert.equal(GlideDeck.init()[0], deck);
});

test('cubicBezier matches the CSS curve', () => {
  const ease = cubicBezier(0.25, 0.1, 0.25, 1);
  assert.equal(ease(0), 0);
  assert.equal(ease(1), 1);
  assert.ok(Math.abs(ease(0.5) - 0.8024) < 0.001);
});
