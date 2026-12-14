'use client';

import { createElement as h, forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { GlideDeck as Engine, optionNames } from './glidedeck.js';

// Layout effect, so the deck exists before the parent reads its ref. React 18
// warns about it on the server, where effects never run anyway.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const cx = (...names) => names.filter(Boolean).join(' ');

function sameOptions(a, b) {
  return optionNames.every((name) => {
    const x = a[name];
    const y = b[name];
    if (x === y) return true;
    if (typeof x === 'function' || typeof y === 'function') return false;
    return JSON.stringify(x) === JSON.stringify(y);
  });
}

/**
 * <GlideDeck effect="pass" autoplay={2600} onChange={({ index }) => …}>
 *   <GlideCard … /> or <GlideSlide>anything</GlideSlide>
 * </GlideDeck>
 *
 * The ref is the engine instance: ref.current.next(), .goTo(2), …
 */
export const GlideDeck = forwardRef(function GlideDeck(props, ref) {
  const { children, className, onChange, onSettle, ...rest } = props;
  const options = {};
  for (const name of optionNames) {
    if (name in rest) {
      options[name] = rest[name];
      delete rest[name];
    }
  }

  const root = useRef(null);
  const deck = useRef(null);
  const applied = useRef(options);
  const handlers = useRef({});

  useEffect(() => {
    handlers.current = { onChange, onSettle };
  });

  useIsoLayoutEffect(() => {
    const instance = new Engine(root.current, applied.current);
    deck.current = instance;
    instance.on('change', (e) => handlers.current.onChange?.(e));
    instance.on('settle', (e) => handlers.current.onSettle?.(e));
    return () => {
      instance.destroy();
      deck.current = null;
    };
  }, []);

  useEffect(() => {
    if (sameOptions(applied.current, options)) return;
    const cleared = Object.fromEntries(Object.keys(applied.current).map((name) => [name, undefined]));
    applied.current = options;
    deck.current?.update({ ...cleared, ...options });
  });

  useImperativeHandle(ref, () => deck.current, []);

  const effect = options.effect ?? 'pass';
  return h(
    'section',
    { ...rest, ref: root, className: cx('gd', className), 'data-effect': typeof effect === 'string' ? effect : effect.name },
    h('div', { className: 'gd__track' }, children),
    h('div', { className: 'gd__controls' }),
  );
});

/** One slide with your own markup. */
export function GlideSlide({ className, ...rest }) {
  return h('article', { ...rest, className: cx('gd__slide', className) });
}

/** A ready-made slide: artwork, label and, when it has children, a "+" that opens them. */
export function GlideCard({ image, media, alt = '', label, background, children, style, actionLabel, ...rest }) {
  const id = useId();
  return h(
    GlideSlide,
    rest,
    h(
      'div',
      { className: 'gd-card', style: background ? { '--gd-card-bg': background, ...style } : style },
      media ?? (image && h('img', { className: 'gd-card__media', src: image, alt, draggable: false })),
      children && h('div', { className: 'gd-card__panel', id }, children),
      h(
        'div',
        { className: 'gd-card__bar' },
        label && h('span', { className: 'gd-card__label' }, label),
        children &&
          h(
            'button',
            {
              type: 'button',
              className: 'gd-card__action',
              'data-gd-toggle': '',
              'aria-expanded': 'false',
              'aria-controls': id,
              'aria-label': actionLabel ?? `More about ${label ?? 'this slide'}`,
            },
            h(
              'svg',
              { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', 'aria-hidden': true },
              h('path', { d: 'M12 5v14M5 12h14' }),
            ),
          ),
      ),
    ),
  );
}

export default GlideDeck;
