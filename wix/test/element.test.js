import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { wait } from '../../test/setup.js';

globalThis.customElements = window.customElements;
globalThis.STYLES = '';
const { imageUrl, linkUrl } = await import('../src/element.js');

const mount = (config, attrs = {}) => {
  const node = document.createElement('glide-deck');
  if (config !== undefined) node.setAttribute('config', typeof config === 'string' ? config : JSON.stringify(config));
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  document.body.append(node);
  return node;
};
const $ = (node, selector) => node.shadowRoot.querySelector(selector);
const three = [{ label: 'a' }, { label: 'b' }, { label: 'c' }];
afterEach(() => document.body.replaceChildren());

test('shows sample slides until it is set up', () => {
  for (const config of [undefined, '', '{"slides":[]}']) assert.equal(mount(config).deck.count, 3);
});

test('bad JSON or an unknown effect warns instead of breaking', () => {
  const warn = console.warn;
  const seen = [];
  console.warn = (m) => seen.push(m);
  assert.equal(mount('{oops').deck.count, 3);
  assert.equal(mount({ effect: 'nope', slides: three }).deck.options.effect, 'pass');
  console.warn = warn;
  assert.equal(seen.length, 2);
});

test('options reach the engine, slide text is never read as HTML', () => {
  const node = mount({ effect: 'fan', autoplay: 2600, slides: [{ label: '<b>x</b>', text: '<img src=x>' }, ...three] });
  assert.equal(node.deck.options.effect, 'fan');
  assert.equal(node.deck.options.autoplay, 2600);
  assert.equal($(node, '.gd-card__label').textContent, '<b>x</b>');
  assert.equal($(node, 'b, img'), null);
});

test('a new config keeps the slide, index moves it, events come from the element', () => {
  const node = mount({ speed: 0, slides: three });
  const seen = [];
  node.addEventListener('change', (e) => seen.push(e.detail.index));
  node.setAttribute('index', '2');
  assert.deepEqual(seen, [2]);
  node.setAttribute('config', JSON.stringify({ speed: 0, slides: [...three, { label: 'd' }] }));
  assert.equal(node.deck.count, 4);
  assert.equal(node.deck.index, 2);
  assert.equal(node.shadowRoot.querySelectorAll('.gd').length, 1);
});

test('removing it stops the timer, putting it back starts it again', async () => {
  const node = mount({ speed: 0, autoplay: 20, slides: three });
  const { deck } = node;
  node.remove();
  const at = deck.index;
  await wait(60);
  assert.equal(deck.index, at);
  document.body.append(node);
  assert.equal(node.deck.count, 3);
});

test('links: label or panel, unsafe ones dropped', () => {
  const node = mount({
    slides: [{ label: 'Shop', link: '/shop' }, { label: 'More', text: 'Hi', link: 'https://example.com', linkText: 'Go' }, { label: 'Bad', link: 'javascript:alert(1)' }],
  });
  const links = [...node.shadowRoot.querySelectorAll('a')];
  assert.deepEqual(links.map((a) => [a.className, a.getAttribute('href')]), [['gd-card__label', '/shop'], ['link', 'https://example.com']]);
  assert.equal(linkUrl(' JaVaScript:alert(1)'), '');
  assert.equal(linkUrl('java\nscript:alert(1)'), '');
  assert.equal(linkUrl('mailto:a@example.com'), 'mailto:a@example.com');
});

test('Wix media addresses become real ones', () => {
  assert.equal(imageUrl('wix:image://v1/abc_123~mv2.jpg/photo.jpg#originWidth=10&originHeight=10'), 'https://static.wixstatic.com/media/abc_123~mv2.jpg');
  assert.equal(imageUrl('https://example.com/a.jpg'), 'https://example.com/a.jpg');
  assert.equal(imageUrl(undefined), '');
});

test('keyboard focus stays inside when its slide moves away', () => {
  const node = mount({ speed: 0, slides: [{ label: 'a', link: '/a' }, { label: 'b' }, { label: 'c' }] });
  $(node, 'a').focus();
  node.deck.next();
  assert.equal(node.shadowRoot.activeElement, $(node, '.gd__track'));
});
