import { GlideDeck } from '../../src/glidedeck.js';

/* global STYLES -- the compiled stylesheet, filled in by build.js */

const TAG = 'glide-deck';
// Settings of this element. Everything else in `config` is a GlideDeck option.
const OWN = ['slides', 'background', 'fog', 'color', 'font', 'cardWidth', 'cardRatio', 'radius', 'padding'];

// Shown until the first slides are set, so the element is never an empty box in the Wix editor.
const SAMPLE = [
  { label: 'Your first slide', background: 'linear-gradient(170deg, #dfe8ff, #ffe9dc)' },
  { label: 'Your second slide', background: 'linear-gradient(170deg, #ffe6c9, #f9d3dc)' },
  { label: 'Your third slide', background: 'linear-gradient(170deg, #d5f0e3, #dfe6fb)' },
];

/** Wix collections store pictures as wix:image://v1/<file>/<name>#…; browsers need the real address. */
export function imageUrl(value) {
  const src = String(value?.src ?? value ?? '').trim();
  const wix = /^(?:wix:)?image:\/\/v1\/([^/#?]+)/.exec(src);
  return wix ? `https://static.wixstatic.com/media/${wix[1]}` : src;
}

/** Only addresses that are safe in a link; '' for anything else, such as javascript: */
export function linkUrl(value) {
  const href = String(value ?? '').trim();
  if (!href) return '';
  try {
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(new URL(href, 'https://site.invalid/').protocol) ? href : '';
  } catch {
    return '';
  }
}

const el = (tag, className, props = {}) => Object.assign(document.createElement(tag), { className }, props);
const framed = () => window.self !== window.top;

function anchor(className, text, slide) {
  const a = el('a', className, { textContent: text });
  a.setAttribute('href', linkUrl(slide.link));
  // Inside an iframe a plain link would open the page in that small frame.
  if (slide.newTab || framed()) Object.assign(a, { target: '_blank', rel: 'noopener' });
  return a;
}

function card(slide, i) {
  const article = el('article', 'gd__slide');
  const box = el('div', 'gd-card');
  if (slide.background) box.style.setProperty('--gd-card-bg', slide.background);
  if (slide.color) box.style.setProperty('--gd-card-ink', slide.color);

  const src = imageUrl(slide.image);
  if (src) box.append(el('img', 'gd-card__media', { src, alt: slide.alt ?? '', draggable: false }));

  const bar = el('div', 'gd-card__bar');
  const linked = linkUrl(slide.link);
  const text = String(slide.text ?? '').trim();
  const label = slide.label || (linked && !text ? slide.linkText || 'Open' : '');
  // With a text panel the link goes in the panel; without one the label is the link.
  if (label) bar.append(linked && !text ? anchor('gd-card__label', label, slide) : el('span', 'gd-card__label', { textContent: label }));

  if (text) {
    const panel = el('div', 'gd-card__panel', { id: `panel-${i}` });
    panel.append(el('p', '', { textContent: text }));
    if (linked) panel.append(anchor('link', slide.linkText || 'Read more', slide));
    const button = el('button', 'gd-card__action', { type: 'button' });
    const attributes = {
      'data-gd-toggle': '',
      'aria-expanded': 'false',
      'aria-controls': panel.id,
      'aria-label': slide.actionLabel || `More about ${slide.label || 'this slide'}`,
    };
    for (const [name, value] of Object.entries(attributes)) button.setAttribute(name, value);
    button.innerHTML =
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
    bar.append(button);
    box.append(panel);
  }
  box.append(bar);
  article.append(box);
  return article;
}

/** Numbers become pixels; text such as "60%" is used as it is. */
const size = (value) => (value === '' || Number.isNaN(Number(value)) ? value : `${value}px`);

/**
 * <glide-deck config='{"effect":"fan","slides":[{"image":"…","label":"…"}]}'></glide-deck>
 *
 * Attributes: `config` (JSON), `index` (shows that slide), `fit` (for a frame of fixed height).
 * Events: `change` and `settle`, with { index } in event.detail.
 */
export class GlideDeckElement extends HTMLElement {
  static observedAttributes = ['config', 'index'];

  connectedCallback() {
    this._render();
  }

  disconnectedCallback() {
    this._at = this.deck?.index;
    this.deck?.destroy();
    this.deck = null;
  }

  attributeChangedCallback(name, before, now) {
    if (!this.isConnected || !this.deck || before === now) return;
    if (name === 'config') this._render();
    else if (now !== null && now.trim() !== '') this.deck.goTo(Number(now));
  }

  _config() {
    const text = this.getAttribute('config');
    if (!text?.trim()) return {};
    try {
      const value = JSON.parse(text);
      return Array.isArray(value) ? { slides: value } : value && typeof value === 'object' ? value : {};
    } catch (error) {
      console.warn(`[glidedeck] "config" is not valid JSON: ${error.message}`);
      return {};
    }
  }

  _render() {
    const config = this._config();
    const given = (Array.isArray(config.slides) ? config.slides : []).filter((s) => s && typeof s === 'object');
    const slides = given.length ? given : SAMPLE;
    const options = Object.fromEntries(Object.entries(config).filter(([name, v]) => !OWN.includes(name) && v !== null));
    const at = this.deck?.index ?? this._at;
    const wanted = this.getAttribute('index')?.trim();
    options.start = at >= 0 ? at : wanted ? Number(wanted) : options.start;

    this.deck?.destroy();
    this.deck = null;
    const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });

    const look = {
      background: config.background,
      color: config.color,
      'font-family': config.font,
      '--gdw-padding': size(config.padding ?? ''),
    };
    for (const [name, value] of Object.entries(look)) {
      if (value) this.style.setProperty(name, value);
      else this.style.removeProperty(name);
    }

    const root = el('section', 'gd');
    const vars = {
      '--gd-fog': config.fog || config.background || '#fff', // what cards at the side fade towards
      '--gdw-card': size(config.cardWidth ?? ''),
      '--gd-card-ratio': config.cardRatio,
      '--gd-radius': size(config.radius ?? ''),
    };
    for (const [name, value] of Object.entries(vars)) if (value) root.style.setProperty(name, value);
    const track = el('div', 'gd__track');
    track.append(...slides.map(card));
    root.append(track);
    shadow.replaceChildren(el('style', '', { textContent: STYLES }), root);

    try {
      this.deck = new GlideDeck(root, options);
    } catch (error) {
      console.warn(error.message);
      this.deck = new GlideDeck(root, { ...options, effect: 'pass' });
    }
    this.deck.on('change', ({ index, previous, source }) => {
      // The engine looks for focus in the document, which cannot see into a shadow root.
      const focused = shadow.activeElement;
      if (focused && this.deck.slides[previous]?.contains(focused)) track.focus({ preventScroll: true });
      this._send('change', { index, previous, source });
    });
    this.deck.on('settle', ({ index }) => this._send('settle', { index }));
  }

  _send(name, detail) {
    this.dispatchEvent(new CustomEvent(name, { detail }));
  }
}

if (!customElements.get(TAG)) customElements.define(TAG, GlideDeckElement);
