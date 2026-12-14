import type { ImageProps } from 'next/image';
import type { ReactElement } from 'react';
import type { GlideCardProps as Base } from './react.js';

export { GlideDeck, GlideSlide } from './react.js';
export type { GlideDeckProps } from './react.js';
export interface GlideCardProps extends Omit<Base, 'image' | 'media'> {
  image?: ImageProps['src'];
  sizes?: string;
  priority?: boolean;
}
export function GlideCard(props: GlideCardProps): ReactElement;
