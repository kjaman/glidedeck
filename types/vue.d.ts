import type { DefineComponent, Plugin } from 'vue';
import type { DeckEvents, GlideDeck as Engine, GlideDeckOptions } from './glidedeck.js';

export interface GlideDeckExposed {
  next(): void;
  prev(): void;
  goTo(index: number, options?: { animate?: boolean }): void;
  play(): void;
  pause(): void;
  getDeck(): Engine | null;
}
export const GlideDeck: DefineComponent<
  GlideDeckOptions,
  GlideDeckExposed,
  {},
  {},
  {},
  {},
  {},
  { change: (event: DeckEvents['change']) => void; settle: (event: DeckEvents['settle']) => void }
>;
export const GlideSlide: DefineComponent<{}>;
export const GlideCard: DefineComponent<{
  image?: string;
  alt?: string;
  label?: string;
  background?: string;
  actionLabel?: string;
}>;
export const GlideDeckPlugin: Plugin;
export default GlideDeck;
