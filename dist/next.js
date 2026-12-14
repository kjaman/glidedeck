'use client';

/**
 * Next.js entry. Same components as `glidedeck/react`, plus a card that uses
 * next/image. Safe to import from Server Components.
 */
import Image from 'next/image';
import { createElement as h } from 'react';
import { GlideCard as BaseCard } from './react.js';

export { GlideDeck, GlideSlide } from './react.js';

/** GlideCard with next/image. `image` takes a path or a static import. */
export function GlideCard({ image, alt = '', sizes = '(max-width: 720px) 60vw, 380px', priority, ...rest }) {
  return h(BaseCard, {
    ...rest,
    media: image && h(Image, { className: 'gd-card__media', src: image, alt, sizes, fill: true, priority, draggable: false }),
  });
}
