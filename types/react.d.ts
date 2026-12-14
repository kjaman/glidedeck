import type { ComponentPropsWithoutRef, ForwardRefExoticComponent, ReactElement, ReactNode, RefAttributes } from 'react';
import type { DeckEvents, GlideDeck as Engine, GlideDeckOptions } from './glidedeck.js';

export interface GlideDeckProps
  extends GlideDeckOptions,
    Omit<ComponentPropsWithoutRef<'section'>, keyof GlideDeckOptions | 'onChange'> {
  onChange?: (event: DeckEvents['change']) => void;
  onSettle?: (event: DeckEvents['settle']) => void;
}
export interface GlideCardProps extends ComponentPropsWithoutRef<'article'> {
  image?: string;
  /** Replaces the default <img>. */
  media?: ReactNode;
  alt?: string;
  label?: string;
  /** Any CSS background. */
  background?: string;
  actionLabel?: string;
}
export const GlideDeck: ForwardRefExoticComponent<GlideDeckProps & RefAttributes<Engine | null>>;
export function GlideSlide(props: ComponentPropsWithoutRef<'article'>): ReactElement;
export function GlideCard(props: GlideCardProps): ReactElement;
export default GlideDeck;
