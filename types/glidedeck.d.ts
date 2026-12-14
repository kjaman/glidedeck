export type EffectName = 'pass' | 'shuffle' | 'fan' | 'orbit' | 'strip' | 'wheel';

export interface SlidePlacement {
  /** Horizontal offset in card widths. */
  x?: number;
  /** Vertical offset in card heights. */
  y?: number;
  scale?: number;
  /** Degrees. */
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  opacity?: number;
  /** Stacking order: higher is closer to the viewer. */
  z?: number;
  /** 0 to 1, fades the slide towards --gd-fog. */
  depth?: number;
}

export interface EffectContext {
  count: number;
  loop: boolean;
  sides: number;
  end: number;
  o: Required<GlideDeckOptions>;
}

export interface Effect {
  (d: number, ctx: EffectContext): SlidePlacement;
  feather?: boolean;
  axis?: 'x' | 'y';
  forward?: boolean;
  defaults?: Partial<GlideDeckOptions>;
}

export interface GlideDeckLabels {
  deck: string;
  slide: string;
  goTo: string;
  previous: string;
  next: string;
  play: string;
  pause: string;
}

export interface GlideDeckOptions {
  effect?: EffectName | Effect;
  start?: number;
  loop?: boolean;
  /** Milliseconds from one move to the next, or false. */
  autoplay?: number | false;
  speed?: number;
  easing?: [number, number, number, number] | ((t: number) => number);
  visible?: number;
  spread?: number;
  scale?: number;
  tilt?: number;
  feather?: number;
  drag?: boolean;
  keyboard?: boolean;
  pauseOnHover?: boolean;
  arrows?: boolean;
  dots?: boolean;
  playButton?: boolean | 'auto';
  labels?: Partial<GlideDeckLabels>;
}

export type ChangeSource = 'api' | 'autoplay' | 'arrow' | 'dot' | 'drag' | 'click' | 'keyboard';

export interface DeckEvents {
  change: { index: number; previous: number; source: ChangeSource; deck: GlideDeck };
  settle: { index: number; deck: GlideDeck };
  progress: { position: number; index: number; deck: GlideDeck };
  play: { deck: GlideDeck };
  pause: { deck: GlideDeck };
}

export class GlideDeck {
  constructor(target: string | Element, options?: GlideDeckOptions);
  static get(target: string | Element): GlideDeck | null;
  static init(scope?: ParentNode): GlideDeck[];
  readonly root: HTMLElement;
  readonly slides: HTMLElement[];
  readonly options: Required<GlideDeckOptions>;
  readonly index: number;
  readonly count: number;
  readonly isPlaying: boolean;
  next(): this;
  prev(): this;
  goTo(index: number, options?: { animate?: boolean }): this;
  play(): this;
  pause(): this;
  update(options?: GlideDeckOptions): this;
  refresh(): this;
  on<K extends keyof DeckEvents>(name: K, handler: (event: DeckEvents[K]) => void): () => void;
  off<K extends keyof DeckEvents>(name: K, handler: (event: DeckEvents[K]) => void): this;
  destroy(): void;
}

export const defaults: GlideDeckOptions;
export const effects: Record<EffectName, Effect> & Record<string, Effect>;
export const optionNames: string[];
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number;
export default GlideDeck;
