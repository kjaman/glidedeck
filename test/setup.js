import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true, url: 'http://localhost/' });
const { window } = dom;
window.matchMedia = () => Object.assign(new window.EventTarget(), { matches: globalThis.reducedMotion === true });

for (const name of ['window', 'document', 'MutationObserver', 'CustomEvent', 'Event', 'KeyboardEvent', 'MouseEvent', 'Node', 'Element', 'HTMLElement', 'SVGElement', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'AbortController', 'AbortSignal']) {
  Object.defineProperty(globalThis, name, { value: name === 'window' ? window : window[name], configurable: true, writable: true });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function mount(count = 3, attrs = '') {
  document.body.innerHTML = `<section class="gd" ${attrs}><div class="gd__track">${Array.from(
    { length: count },
    (_, i) => `<article class="gd__slide"><button data-gd-toggle aria-expanded="false">${i}</button></article>`,
  ).join('')}</div></section>`;
  return document.querySelector('.gd');
}
