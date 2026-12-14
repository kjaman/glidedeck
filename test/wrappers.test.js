import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wait } from './setup.js';

const React = await import('react');
const { createRoot, hydrateRoot } = await import('react-dom/client');
const { renderToString } = await import('react-dom/server');
const ReactDeck = await import('../dist/react.js');
const Vue = await import('vue');
const VueDeck = await import('../dist/vue.js');
const h = React.createElement;

const host = () => {
  document.body.innerHTML = '<div id="app"></div>';
  return document.getElementById('app');
};
const slides = (names) => names.map((n) => h(ReactDeck.GlideCard, { key: n, label: n }, `About ${n}`));

test('React: mounts under StrictMode, reports changes, updates, unmounts', async () => {
  const root = createRoot(host());
  const ref = React.createRef();
  const seen = [];
  const App = ({ names, effect }) =>
    h(React.StrictMode, null, h(ReactDeck.GlideDeck, { ref, effect, speed: 0, className: 'mine', labels: { deck: 'Ideas' }, onChange: (e) => seen.push(e.index) }, slides(names)));

  await React.act(() => root.render(h(App, { names: ['a', 'b', 'c'] })));
  assert.equal(ref.current.count, 3);
  assert.equal(document.querySelectorAll('.gd__bar').length, 1);
  assert.equal(document.querySelector('.gd.mine').getAttribute('aria-label'), 'Ideas');

  ref.current.next();
  assert.deepEqual(seen, [1]);

  const engine = ref.current;
  await React.act(() => root.render(h(App, { names: ['a', 'b', 'c', 'd'], effect: 'fan' })));
  await wait(5);
  assert.equal(ref.current, engine, 'the same engine keeps running');
  assert.equal(engine.count, 4);
  assert.equal(engine.options.effect, 'fan');
  assert.equal(engine.index, 1);

  await React.act(() => root.render(h(App, { names: ['a', 'b', 'c', 'd'] })));
  assert.equal(engine.options.effect, 'pass', 'a removed prop goes back to its default');

  await React.act(() => root.unmount());
  assert.equal(document.querySelector('.gd'), null);
});

test('React: server HTML hydrates without warnings', async () => {
  const app = h(ReactDeck.GlideDeck, { speed: 0 }, slides(['a', 'b', 'c']));
  const el = host();
  el.innerHTML = renderToString(app);
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  let root;
  await React.act(() => { root = hydrateRoot(el, app, { onRecoverableError: (e) => errors.push(String(e)) }); });
  console.error = original;
  assert.deepEqual(errors, []);
  assert.ok(document.querySelector('.gd[data-ready]'));
  await React.act(() => root.unmount());
});

test('Vue: mounts, reports changes, reacts to props and slides, unmounts', async () => {
  const names = Vue.ref(['a', 'b', 'c']);
  const effect = Vue.ref('pass');
  const deck = Vue.ref(null);
  const seen = [];
  const app = Vue.createApp(() =>
    Vue.h(VueDeck.GlideDeck, { ref: deck, effect: effect.value, speed: 0, onChange: (e) => seen.push(e.index) }, () =>
      names.value.map((n) => Vue.h(VueDeck.GlideCard, { key: n, label: n }, () => `About ${n}`)),
    ),
  );
  app.mount(host());
  const engine = deck.value.getDeck();
  assert.equal(engine.options.loop, true, 'missing Boolean props keep the default');
  deck.value.next();
  assert.deepEqual(seen, [1]);

  names.value = [...names.value, 'd'];
  effect.value = 'orbit';
  await Vue.nextTick();
  await wait(5);
  assert.equal(engine.count, 4);
  assert.equal(engine.options.effect, 'orbit');
  assert.equal(document.querySelectorAll('.gd__dot').length, 4);

  app.unmount();
  assert.equal(document.querySelector('.gd'), null);
});
