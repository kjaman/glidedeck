const $ = (selector) => document.querySelector(selector);
const { effects, defaults } = GlideDeck;

const CARDS = [
  { image: 'bulb', label: 'Grow a bright idea', text: 'Every deck starts with one slide. Put anything inside it: a picture, a form, a video.' },
  { image: 'hourglass', label: 'Keep time on your side', text: 'Autoplay waits while someone reads, hovers, or looks at another tab.' },
  { image: 'key', label: 'Unlock the next step', text: 'Click a card at the side, drag, press an arrow key, or call next() yourself.' },
  { image: 'plane', label: 'Ship it before lunch', text: 'Two files on a plain page, or one import in React, Vue and Next.js.' },
  { image: 'magnet', label: 'Pull people in', text: 'Keep the label short. This panel holds the longer story.' },
];
let panelId = 0;

function deckMarkup(count, from = 0) {
  const order = CARDS.map((_, i) => CARDS[(i + from) % CARDS.length]).slice(0, count);
  return `<section class="gd"><div class="gd__track">${order.map((card) => {
    const id = `panel-${++panelId}`;
    return `<article class="gd__slide"><div class="gd-card">
      <img class="gd-card__media" src="assets/${card.image}.svg" alt="" draggable="false">
      <div class="gd-card__panel" id="${id}"><p>${card.text}</p></div>
      <div class="gd-card__bar"><span class="gd-card__label">${card.label}</span>
      <button type="button" class="gd-card__action" data-gd-toggle aria-expanded="false" aria-controls="${id}" aria-label="More about: ${card.label}">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
    </div></article>`;
  }).join('')}</div></section>`;
}
function makeDeck(host, count, from, options) {
  host.innerHTML = deckMarkup(count, from);
  return new GlideDeck(host.firstElementChild, options);
}

/* ---- hero: the original three-card loop */
makeDeck($('#hero'), 3, 0, { autoplay: 2600, labels: { deck: 'GlideDeck demo' } });

/* ---- variations */
const VARIATIONS = [
  ['pass', 'Cards swap through a soft seam', '', 3],
  ['shuffle', 'The top card goes to the back of the pile', 'peach', 4],
  ['fan', 'Held like a hand of playing cards', 'mint', 5],
  ['orbit', 'All cards on one turning ring', 'lilac', 5],
  ['strip', 'A calm row with peeking neighbours', 'sky', 5],
  ['wheel', 'Rolls up and down over a drum', 'rose', 5],
];
VARIATIONS.forEach(([effect, text, tint, count], i) => {
  const tile = document.createElement('article');
  tile.className = 'tile';
  if (tint) tile.dataset.tint = tint;
  tile.innerHTML = `<header><h3>${effect}</h3><p>${text}</p></header><div></div>`;
  $('#tiles').append(tile);
  makeDeck(tile.lastElementChild, count, i % 5, { effect, autoplay: 3000 + i * 270, labels: { deck: `${effect} effect` } });
});

/* ---- playground */
const form = $('#controls');
const NUMBERS = ['spread', 'scale', 'tilt', 'feather', 'speed', 'visible'];
const UNITS = { tilt: '°', speed: ' ms' };
$('#effects').insertAdjacentHTML('beforeend', Object.keys(effects).map((name) =>
  `<label><input type="radio" name="effect" value="${name}"${name === 'pass' ? ' checked' : ''}>${name}</label>`).join(''));

const lab = makeDeck($('#lab'), 5, 2, { labels: { deck: 'Playground deck' } });
const baseline = (effect) => ({ ...defaults, ...effects[effect].defaults });

function showValues() {
  for (const name of NUMBERS) {
    form[name].closest('label').querySelector('output').textContent = form[name].value + (UNITS[name] || '');
  }
}
function loadDefaults() {
  const base = baseline(form.effect.value);
  for (const name of NUMBERS) form[name].value = base[name];
  form.feather.disabled = !effects[form.effect.value].feather;
}
/** Only what differs from the defaults: this is also what the code sample shows. */
function chosen() {
  const base = baseline(form.effect.value);
  const out = {};
  if (form.effect.value !== 'pass') out.effect = form.effect.value;
  for (const name of NUMBERS) if (Number(form[name].value) !== base[name]) out[name] = Number(form[name].value);
  if (form.autoplay.checked) out.autoplay = 2600;
  if (form.arrows.checked) out.arrows = true;
  if (!form.dots.checked) out.dots = false;
  if (!form.loop.checked) out.loop = false;
  return out;
}

const quote = (v) => (typeof v === 'string' ? `'${v}'` : String(v));
const literal = (o) => (Object.keys(o).length ? `{ ${Object.entries(o).map(([k, v]) => `${k}: ${quote(v)}`).join(', ')} }` : '');
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const jsx = (o) => Object.entries(o).map(([k, v]) => (typeof v === 'string' ? ` ${k}="${v}"` : v === true ? ` ${k}` : ` ${k}={${v}}`)).join('');
const bound = (o) => Object.entries(o).map(([k, v]) => (typeof v === 'string' ? ` ${kebab(k)}="${v}"` : ` :${kebab(k)}="${v}"`)).join('');

const SAMPLES = {
  HTML: (o) => `<link rel="stylesheet" href="glidedeck.min.css">

<section class="gd" data-glidedeck='${JSON.stringify(o)}'>
  <div class="gd__track">
    <article class="gd__slide"><img src="one.jpg" alt="…"></article>
    <article class="gd__slide"><img src="two.jpg" alt="…"></article>
    <article class="gd__slide"><img src="three.jpg" alt="…"></article>
  </div>
</section>

<script src="glidedeck.min.js"></script>`,
  JavaScript: (o) => `import { GlideDeck } from 'glidedeck';
import 'glidedeck/css';

// Same markup as in the HTML tab, without data-glidedeck.
const deck = new GlideDeck('#deck'${literal(o) && `, ${literal(o)}`});

deck.on('change', ({ index }) => console.log(index));`,
  SCSS: () => `// Set the defaults once…
@use 'glidedeck/scss' as glidedeck with (
  $card-width: clamp(200px, 50cqi, 340px),
  $card-ratio: 0.8,
  $fog: #f4f1ea
);

// …and give one deck its own look.
.team-deck {
  @include glidedeck.theme($card-width: 280px, $control: #2348e0);
}`,
  React: (o) => `import { GlideDeck, GlideCard, GlideSlide } from 'glidedeck/react';
import 'glidedeck/css';

export function Ideas() {
  return (
    <GlideDeck${jsx(o)} onChange={({ index }) => console.log(index)}>
      <GlideCard image="/bulb.svg" label="Grow a bright idea">
        <p>Opens behind the plus button.</p>
      </GlideCard>
      <GlideCard image="/key.svg" label="Unlock the next step" />
      <GlideSlide>Any markup you like</GlideSlide>
    </GlideDeck>
  );
}`,
  'Next.js': (o) => `// app/layout.js
import 'glidedeck/css';

// app/page.js: a Server Component is fine
import { GlideDeck, GlideCard } from 'glidedeck/next';
import bulb from './bulb.png';

export default function Page() {
  return (
    <GlideDeck${jsx(o)}>
      <GlideCard image={bulb} label="Grow a bright idea" priority />
      <GlideCard image="/key.png" label="Unlock the next step" />
      <GlideCard image="/plane.png" label="Ship it before lunch" />
    </GlideDeck>
  );
}`,
  Vue: (o) => `<script setup>
import { GlideDeck, GlideCard, GlideSlide } from 'glidedeck/vue';
import 'glidedeck/css';
</script>

<template>
  <GlideDeck${bound(o)} @change="({ index }) => console.log(index)">
    <GlideCard image="/bulb.svg" label="Grow a bright idea">
      <p>Opens behind the plus button.</p>
    </GlideCard>
    <GlideCard image="/key.svg" label="Unlock the next step" />
    <GlideSlide>Any markup you like</GlideSlide>
  </GlideDeck>
</template>`,
  Laravel: (o) => `{{-- php artisan vendor:publish --tag=glidedeck-assets --}}
@glidedeckStyles

<x-glidedeck::deck${bound(o)}>
    @foreach ($ideas as $idea)
        <x-glidedeck::card :image="$idea->image" :label="$idea->title">
            <p>{{ $idea->summary }}</p>
        </x-glidedeck::card>
    @endforeach
</x-glidedeck::deck>

@glidedeckScripts`,
  Wix: (o) => `<!-- No coding: make this with your own slides at https://kjaman.github.io/glidedeck/wix/
     In Wix it goes in Add Elements > Embed Code > Embed HTML. -->
<glide-deck fit config='${JSON.stringify({
    ...o,
    slides: [
      { image: 'https://kjaman.github.io/glidedeck/assets/bulb.svg', label: 'Grow a bright idea' },
      { image: 'https://kjaman.github.io/glidedeck/assets/hourglass.svg', label: 'Take your time' },
      { image: 'https://kjaman.github.io/glidedeck/assets/key.svg', label: 'Unlock the next step' },
    ],
  }, null, 2)}'></glide-deck>
<script src="https://cdn.jsdelivr.net/gh/kjaman/glidedeck@wix-1.0.0/wix/glidedeck-wix.js"></script>`,
};
let current = 'HTML';
$('#tabs').innerHTML = `${Object.keys(SAMPLES).map((name) =>
  `<button type="button" role="tab" aria-controls="panel" data-name="${name}">${name}</button>`).join('')}`;
const tabs = [...$('#tabs').children];
const copyCode = document.createElement('button');
copyCode.type = 'button';
copyCode.className = 'copy-code';
copyCode.textContent = 'Copy';
$('#tabs').append(copyCode);

function showCode() {
  $('#code').textContent = SAMPLES[current](chosen());
  tabs.forEach((tab) => {
    const on = tab.dataset.name === current;
    tab.setAttribute('aria-selected', on);
    tab.tabIndex = on ? 0 : -1;
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => { current = tab.dataset.name; showCode(); });
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    next.focus();
    next.click();
  });
});

const reset = Object.fromEntries(['effect', ...NUMBERS, 'autoplay', 'arrows', 'dots', 'loop'].map((name) => [name, undefined]));
form.addEventListener('input', (e) => {
  if (e.target.name === 'effect') loadDefaults();
  showValues();
  lab.update({ ...reset, ...chosen() });
  showCode();
});
form.addEventListener('submit', (e) => e.preventDefault());
// Show what a change does as soon as the slider is let go.
form.addEventListener('change', (e) => e.target.type === 'range' && lab.next());
form.reset();
loadDefaults();
showValues();
showCode();

/* ---- small things */
async function copy(text, label) {
  const before = label.textContent;
  try {
    await navigator.clipboard.writeText(text);
    label.textContent = 'Copied';
  } catch {
    label.textContent = 'Press Ctrl+C';
  }
  setTimeout(() => { label.textContent = before; }, 1400);
}
document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(b.dataset.copy, b.querySelector('span'))));
copyCode.addEventListener('click', () => copy($('#code').textContent, copyCode));
$('#theme').addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('gd-theme', root.dataset.theme); } catch { /* private mode */ }
});
