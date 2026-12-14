/*! GlideDeck | MIT licence */
import { easeOut, toEasing } from './easing.js';
import { effects } from './effects.js';

export { cubicBezier } from './easing.js';
export { effects };

/** Options every effect shares. Effect-specific ones live in `effect.defaults`. */
export const defaults = {
  effect: 'pass', // name in `effects`, or your own function
  start: 0,
  loop: true, // needs 3+ slides; with fewer the deck rewinds
  autoplay: false, // milliseconds from one move to the next, or false
  speed: 1240,
  easing: [0.4, 0, 0.1, 1],
  feather: 0.16, // softness of the crossing seam, in card widths; 0 = hard
  drag: true,
  keyboard: true,
  pauseOnHover: true,
  arrows: false,
  dots: true,
  playButton: 'auto', // 'auto' = shown when autoplay is on
  labels: {
    deck: 'Slideshow',
    slide: '{n} of {total}',
    goTo: 'Go to slide {n}',
    previous: 'Previous slide',
    next: 'Next slide',
    play: 'Play slideshow',
    pause: 'Pause slideshow',
  },
};

/** Every option name. The React and Vue components use this to split their props. */
export const optionNames = [...Object.keys(defaults), 'visible', 'spread', 'scale', 'tilt'];

const ICONS = {
  previous: 'M14.5 6 8.5 12l6 6',
  next: 'm9.5 6 6 6-6 6',
  pause: 'M9 7v10M15 7v10',
  play: 'M9 6.8v10.4l8-5.2z',
};
const SEAM_WINDOW = 0.32; // part of a move, either side of half way, with a soft seam
const DRAG_THRESHOLD = 6;

const mod = (n, m) => ((n % m) + m) % m;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
const round = (n) => Math.round(n * 1000) / 1000;
const instances = new WeakMap();

export class GlideDeck {
  /** The deck already running on an element, if any. */
  static get(target) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    return (el && instances.get(el)) || null;
  }

  /** Starts every `[data-glidedeck]` inside `scope` that is not running yet. */
  static init(scope = document) {
    return [...scope.querySelectorAll('[data-glidedeck]')].map(
      (el) => instances.get(el) || new GlideDeck(el, JSON.parse(el.dataset.glidedeck || '{}')),
    );
  }

  constructor(target, options = {}) {
    const root = typeof target === 'string' ? document.querySelector(target) : target;
    if (!root) throw new Error(`[glidedeck] Element not found: ${target}`);
    if (instances.has(root)) throw new Error('[glidedeck] This element already has a deck. Call destroy() first.');
    const track = root.querySelector('.gd__track');
    if (!track) throw new Error('[glidedeck] Missing a ".gd__track" element inside the root.');

    this.root = root;
    this.track = track;
    this.slides = [];
    this._handlers = {};
    this._paused = new Set(); // reasons autoplay is on hold
    this._userOptions = { ...options };
    this._controls = null;
    this._abort = new AbortController();
    this._configure();

    this._collect();
    this._position = this._target = this._clampIndex(this.options.start);

    this._motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (this._motion.matches) this._paused.add('user');

    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'carousel');
    track.tabIndex = -1;

    instances.set(root, this);
    this._listen();
    this._measure();
    this._renderControls();
    this._syncState();
    this._draw();
    root.setAttribute('data-ready', '');
    this._schedule();
  }

  /** Index of the active slide (the destination, while moving). */
  get index() {
    return this.slides.length ? mod(this._target, this.slides.length) : -1;
  }

  get count() {
    return this.slides.length;
  }

  get isPlaying() {
    return Boolean(this.options.autoplay) && !this._paused.has('user');
  }

  next() {
    return this._step(1, 'api');
  }

  prev() {
    return this._step(-1, 'api');
  }

  /** Moves to a slide, the short way round when looping. */
  goTo(index, { animate = true } = {}) {
    return this._goTo(index, animate, 'api');
  }

  play() {
    this._paused.delete('user');
    // A straight deck that has reached its end starts over.
    if (!this.options.loop && this.index === this.count - 1) this._goTo(0, true, 'api');
    else this._resetTimer();
    this._syncPlayState();
    return this;
  }

  pause() {
    this._hold('user');
    return this;
  }

  /** Changes options on a running deck. */
  update(options = {}) {
    this._userOptions = { ...this._userOptions, ...options };
    this._configure();
    this._stop();
    this._position = this._target = this._clampIndex(this.index);
    this._measure();
    this._renderControls();
    this._syncState();
    this._draw();
    this._resetTimer();
    return this;
  }

  /** Re-reads the slides. Happens by itself when they are added or removed. */
  refresh() {
    const active = this.slides[this.index];
    const before = this.index;
    this._collect();
    const kept = this.slides.indexOf(active);
    this._stop();
    this._position = this._target = this._clampIndex(kept >= 0 ? kept : Math.max(before, 0));
    this._measure();
    this._renderControls();
    this._syncState();
    this._draw();
    this._resetTimer();
    return this;
  }

  /** Listens to 'change', 'settle', 'progress', 'play' or 'pause'. Returns an unsubscribe function. */
  on(name, handler) {
    (this._handlers[name] ||= new Set()).add(handler);
    return () => this.off(name, handler);
  }

  off(name, handler) {
    this._handlers[name]?.delete(handler);
    return this;
  }

  /** Removes listeners, controls and every attribute and style the deck added. */
  destroy() {
    if (!instances.has(this.root)) return;
    this._stop();
    clearTimeout(this._timer);
    this._abort.abort();
    this._resizer?.disconnect();
    this._viewer?.disconnect();
    this._mutations?.disconnect();
    this._removeControls();
    this.slides.forEach((slide) => this._cleanSlide(slide));
    for (const name of ['role', 'aria-roledescription', 'data-ready', 'data-dragging', 'data-playing', 'data-held', 'data-beat']) {
      this.root.removeAttribute(name);
    }
    if (this._ownsLabel) this.root.removeAttribute('aria-label');
    if (this._ownsEffect) this.root.removeAttribute('data-effect');
    this.root.style.removeProperty('--gd-interval');
    this.track.removeAttribute('tabindex');
    this.track.removeAttribute('aria-live');
    this._handlers = {};
    instances.delete(this.root);
  }

  /* ---------------------------------------------------------------- setup */

  _configure() {
    const given = Object.fromEntries(Object.entries(this._userOptions).filter(([, v]) => v !== undefined));
    const chosen = given.effect ?? defaults.effect;
    const effect = typeof chosen === 'function' ? chosen : effects[chosen];
    if (!effect) {
      throw new Error(`[glidedeck] Unknown effect "${chosen}". Available: ${Object.keys(effects).join(', ')}.`);
    }
    this._effect = effect;
    this.options = {
      ...defaults,
      ...effects.pass.defaults,
      ...effect.defaults,
      ...given,
      labels: { ...defaults.labels, ...given.labels },
    };
    this._ease = toEasing(this.options.easing);

    const { root, options } = this;
    if (this._ownsEffect === undefined) this._ownsEffect = !root.hasAttribute('data-effect');
    root.setAttribute('data-effect', typeof chosen === 'function' ? chosen.name || 'custom' : chosen);
    if (this._ownsLabel === undefined) {
      this._ownsLabel = !root.hasAttribute('aria-label') && !root.hasAttribute('aria-labelledby');
    }
    if (this._ownsLabel) root.setAttribute('aria-label', options.labels.deck);
    root.style.setProperty('--gd-interval', `${Number(options.autoplay) || 0}ms`);
  }

  _collect() {
    const found = [...this.track.children].filter((el) => el.classList.contains('gd__slide'));
    this.slides.filter((el) => !found.includes(el)).forEach((el) => this._cleanSlide(el));
    this.slides = found;
  }

  _cleanSlide(slide) {
    for (const name of ['role', 'aria-roledescription', 'inert', 'data-state', 'data-open']) slide.removeAttribute(name);
    if (slide.dataset.gdLabel !== undefined) {
      slide.removeAttribute('aria-label');
      delete slide.dataset.gdLabel;
    }
    for (const name of ['transform', 'opacity', 'visibility', 'z-index', 'mask-image', '-webkit-mask-image', '--gd-depth', '--gd-d']) {
      slide.style.removeProperty(name);
    }
  }

  _listen() {
    const { root, track } = this;
    const on = (el, type, fn, extra) => el.addEventListener(type, fn, { signal: this._abort.signal, ...extra });

    on(track, 'pointerdown', (e) => this._dragStart(e));
    on(track, 'pointermove', (e) => this._dragMove(e));
    on(track, 'pointerup', (e) => this._dragEnd(e));
    on(track, 'pointercancel', (e) => this._dragEnd(e, true));
    on(track, 'dragstart', (e) => this.options.drag && e.preventDefault());
    on(track, 'click', (e) => this._click(e), { capture: true });
    on(root, 'keydown', (e) => this._key(e));

    on(root, 'pointerenter', (e) => e.pointerType === 'mouse' && this.options.pauseOnHover && this._hold('hover'));
    on(root, 'pointerleave', () => this._release('hover'));
    // Only keyboard focus holds the deck; a mouse click on a dot should not freeze it.
    on(root, 'focusin', (e) => e.target.matches?.(':focus-visible') && this._hold('focus'));
    on(root, 'focusout', (e) => !root.contains(e.relatedTarget) && this._release('focus'));
    on(document, 'visibilitychange', () => (document.hidden ? this._hold('hidden') : this._release('hidden')));
    on(this._motion, 'change', (e) => (e.matches ? this.pause() : undefined));

    if (typeof ResizeObserver !== 'undefined') {
      this._resizer = new ResizeObserver(() => {
        this._measure();
        this._draw();
      });
      this._resizer.observe(track);
    }
    if (typeof IntersectionObserver !== 'undefined') {
      this._viewer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) this._release('offscreen');
        else this._hold('offscreen');
      });
      this._viewer.observe(root);
    }
    this._mutations = new MutationObserver(() => {
      const now = [...track.children].filter((el) => el.classList.contains('gd__slide'));
      if (now.length !== this.slides.length || now.some((el, i) => el !== this.slides[i])) this.refresh();
    });
    this._mutations.observe(track, { childList: true });
  }

  _measure() {
    const slide = this.slides[0];
    this._width = slide?.offsetWidth || 1;
    this._height = slide?.offsetHeight || 1;
    this._rtl = getComputedStyle(this.root).direction === 'rtl';
  }

  /* ------------------------------------------------------------- movement */

  get _loops() {
    return this.options.loop && this.slides.length > 2;
  }

  _clampIndex(index) {
    const n = this.slides.length;
    return n ? clamp(Math.trunc(Number(index)) || 0, 0, n - 1) : 0;
  }

  _step(by, source) {
    const n = this.slides.length;
    if (n < 2) return this;
    if (this._loops) return this._moveTo(this._target + by, true, source);
    const wanted = this._target + by;
    if (wanted >= 0 && wanted < n) return this._moveTo(wanted, true, source);
    // `loop` with two slides, or the end of a straight deck.
    return this.options.loop ? this._moveTo(mod(wanted, n), true, source) : this;
  }

  _goTo(index, animate, source) {
    const n = this.slides.length;
    if (!n) return this;
    let to = this._clampIndex(index);
    if (this._loops) {
      const diff = to - mod(this._target, n);
      to = this._target + diff - n * Math.round(diff / n);
    }
    return this._moveTo(to, animate, source);
  }

  _moveTo(target, animate, source, released = false) {
    const previous = this.index;
    const interrupted = released || Boolean(this._frame);
    this._target = target;
    if (this.index !== previous) {
      this._syncState();
      this._emit('change', { index: this.index, previous, source });
      if (!instances.has(this.root)) return this; // destroyed by a handler
    }
    this._resetTimer();

    const from = this._position;
    const distance = target - from;
    this._stop();
    if (!animate || this._motion.matches || this.options.speed <= 0 || Math.abs(distance) < 1e-4) {
      this._settle();
      return this;
    }
    const ease = interrupted ? easeOut : this._ease;
    const speed = this.options.speed * (interrupted ? 0.75 : 1) * Math.max(1, Math.sqrt(Math.abs(distance)));
    let began;
    const tick = (now) => {
      began ??= now;
      const t = (now - began) / speed;
      if (t >= 1) {
        this._frame = 0;
        this._settle();
        return;
      }
      this._position = from + distance * ease(Math.max(t, 0));
      this._frame = requestAnimationFrame(tick);
      this._draw();
    };
    this._frame = requestAnimationFrame(tick);
    return this;
  }

  _stop() {
    cancelAnimationFrame(this._frame);
    this._frame = 0;
  }

  _settle() {
    const n = this.slides.length;
    if (n && this._loops) this._target = mod(this._target, n);
    this._position = this._target;
    this._draw();
    this._emit('settle', { index: this.index });
  }

  /* -------------------------------------------------------------- drawing */

  _distance(i) {
    const n = this.slides.length;
    const d = i - this._position;
    if (!this._loops) return d;
    if (!this._effect.forward) return d - n * Math.round(d / n);
    const ahead = mod(d, n);
    return ahead > n - 1 + 1e-6 ? ahead - n : ahead;
  }

  _draw() {
    const { slides, options: o, _effect: effect } = this;
    const count = slides.length;
    if (!count) return;
    const loop = this._loops;
    let sides = Math.max(0, Math.floor((o.visible - 1) / 2));
    if (loop) sides = Math.min(sides, Math.floor((count - 1) / 2));
    const ctx = { count, loop, sides, end: loop ? Math.min(sides + 1, count / 2) : sides + 1, o };

    const distances = slides.map((_, i) => this._distance(i));
    const places = distances.map((d) => ({
      x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0, opacity: 1, z: 0, depth: 0, ...effect(d, ctx),
    }));
    if (this._rtl && effect.axis !== 'y') {
      for (const p of places) {
        p.x = -p.x;
        p.rotateY = -p.rotateY;
        p.rotateZ = -p.rotateZ;
      }
    }
    const order = places.map((_, i) => i).sort((a, b) => places[a].z - places[b].z || distances[b] - distances[a]);
    const masks = effect.feather && o.feather > 0 ? this._seam(places, order) : {};

    order.forEach((i, rank) => {
      const p = places[i];
      const { style } = slides[i];
      style.transform =
        `translate(${round(p.x * 100)}%, ${round(p.y * 100)}%) perspective(${round(this._width * 3.2)}px) ` +
        `rotateX(${round(p.rotateX)}deg) rotateY(${round(p.rotateY)}deg) rotateZ(${round(p.rotateZ)}deg) scale(${round(p.scale)})`;
      style.opacity = round(clamp(p.opacity, 0, 1));
      style.visibility = p.opacity <= 0.001 ? 'hidden' : 'visible';
      style.zIndex = rank + 1;
      style.setProperty('--gd-depth', round(clamp(p.depth, 0, 1)));
      style.setProperty('--gd-d', round(distances[i]));
      const mask = masks[i] || 'none';
      style.setProperty('-webkit-mask-image', mask);
      style.setProperty('mask-image', mask);
    });
    this._emit('progress', { position: this._position, index: this.index });
  }

  /**
   * While two cards trade places, the front one is masked along the line where
   * they overlap. At the half-way point that line is exactly the middle of the
   * overlap, so swapping which card is in front changes nothing on screen.
   */
  _seam(places, order) {
    const base = Math.floor(this._position);
    const p = this._position - base;
    const strength = 1 - Math.abs(p - 0.5) / SEAM_WINDOW;
    if (strength <= 0) return {};
    const n = places.length;
    if (!this._loops && (base < 0 || base + 1 >= n)) return {};
    const a = mod(base, n);
    const b = mod(base + 1, n);
    const top = order.indexOf(a) > order.indexOf(b) ? a : b;
    const under = top === a ? b : a;

    const vertical = this._effect.axis === 'y';
    const size = vertical ? this._height : this._width;
    const at = (i) => (vertical ? places[i].y : places[i].x) * size;
    const { scale, rotateZ } = places[top];
    const soft = this.options.feather * this._width;
    const toward = Math.sign(at(under) - at(top)) || 1;
    const k = strength * strength * (3 - 2 * strength);
    const edge = (scale * size) / 2 + soft / 2;
    const middle = Math.abs(at(under) - at(top)) / 2;
    const line = (edge + (middle - edge) * k) / scale;
    const half = soft / scale / 2;
    const angle = (vertical ? (toward > 0 ? 180 : 0) : toward > 0 ? 90 : 270) - rotateZ;
    return {
      [top]: `linear-gradient(${round(angle)}deg, #000 calc(50% + ${round(line - half)}px), transparent calc(50% + ${round(line + half)}px))`,
    };
  }

  /* ---------------------------------------------------------------- state */

  _syncState() {
    const { slides, options, index } = this;
    const total = slides.length;
    const focused = document.activeElement;
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      if (!slide.hasAttribute('aria-label') || slide.dataset.gdLabel !== undefined) {
        slide.dataset.gdLabel = '';
        slide.setAttribute('aria-label', fill(options.labels.slide, { n: i + 1, total }));
      }
      slide.setAttribute('data-state', active ? 'active' : 'idle');
      if (!active) {
        this._toggle(slide, false);
        // Keep keyboard users inside the deck when their slide goes inert.
        if (slide.contains(focused)) this.track.focus({ preventScroll: true });
      }
      slide.toggleAttribute('inert', !active);
    });
    this._dots?.forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (this._arrows) {
      const ends = !options.loop;
      this._arrows.previous.disabled = total < 2 || (ends && index === 0);
      this._arrows.next.disabled = total < 2 || (ends && index === total - 1);
    }
    this._syncPlayState();
  }

  _syncPlayState() {
    const playing = this.isPlaying;
    this.root.toggleAttribute('data-playing', playing);
    this.root.toggleAttribute('data-held', this._paused.size > 0);
    this.track.setAttribute('aria-live', playing ? 'off' : 'polite');
    if (this._announced !== undefined && this._announced !== playing) this._emit(playing ? 'play' : 'pause', {});
    this._announced = playing;
    if (!this._playButton) return;
    const name = playing ? 'pause' : 'play';
    if (this._playButton.dataset.icon === name) return;
    this._playButton.dataset.icon = name;
    this._playButton.setAttribute('aria-label', this.options.labels[name]);
    this._playButton.querySelector('path').setAttribute('d', ICONS[name]);
  }

  /** Opens or closes the details panel of a slide. */
  _toggle(slide, open) {
    if (slide.hasAttribute('data-open') === open) return;
    slide.toggleAttribute('data-open', open);
    slide.querySelectorAll('[data-gd-toggle]').forEach((b) => b.setAttribute('aria-expanded', String(open)));
    if (open) this._hold('open');
    else this._release('open');
  }

  /* ------------------------------------------------------------- controls */

  _button(className, label, icon) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.setAttribute('aria-label', label);
    if (icon) {
      button.innerHTML =
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" ' +
        `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[icon]}"/></svg>`;
    }
    return button;
  }

  _renderControls() {
    const { options: o, slides, root } = this;
    const refocus = this._controls?.contains(document.activeElement);
    this._removeControls();
    const playable = Boolean(o.autoplay) && o.playButton !== false;
    if (slides.length < 2 || !(o.arrows || o.dots || playable || o.playButton === true)) return;

    let box = root.querySelector('.gd__controls');
    this._ownsControls = !box;
    if (!box) {
      box = document.createElement('div');
      box.className = 'gd__controls';
      root.append(box);
    }
    this._controls = box;

    const bar = document.createElement('div');
    bar.className = 'gd__bar';
    const add = (button, action) => {
      button.addEventListener('click', action);
      bar.append(button);
      return button;
    };
    if (playable || o.playButton === true) {
      this._playButton = add(this._button('gd__button gd__play', o.labels.play, 'play'), () =>
        this.isPlaying ? this.pause() : this.play(),
      );
    }
    if (o.arrows) {
      const previous = add(this._button('gd__button gd__arrow', o.labels.previous, 'previous'), () => this._step(-1, 'arrow'));
      this._arrows = { previous };
    }
    if (o.dots) {
      const dots = document.createElement('div');
      dots.className = 'gd__dots';
      this._dots = slides.map((_, i) => {
        const dot = this._button('gd__dot', fill(o.labels.goTo, { n: i + 1 }));
        dot.append(document.createElement('span'));
        dot.addEventListener('click', () => this._goTo(i, true, 'dot'));
        dots.append(dot);
        return dot;
      });
      bar.append(dots);
    }
    if (o.arrows) {
      this._arrows.next = add(this._button('gd__button gd__arrow', o.labels.next, 'next'), () => this._step(1, 'arrow'));
    }
    box.append(bar);
    this._bar = bar;
    if (refocus) this.track.focus({ preventScroll: true });
  }

  _removeControls() {
    this._bar?.remove();
    if (this._ownsControls) this._controls?.remove();
    this._bar = this._controls = this._playButton = this._arrows = this._dots = null;
  }

  /* ------------------------------------------------------------- autoplay */

  _hold(reason) {
    if (this._paused.has(reason)) return;
    if (!this._paused.size && this._timer) {
      clearTimeout(this._timer);
      this._timer = 0;
      this._remaining = Math.max(0, this._due - performance.now());
    }
    this._paused.add(reason);
    this._syncPlayState();
  }

  _release(reason) {
    if (!this._paused.delete(reason)) return;
    this._syncPlayState();
    this._schedule();
  }

  _resetTimer() {
    clearTimeout(this._timer);
    this._timer = 0;
    this._remaining = undefined;
    // Restarts the progress bar in the active dot.
    this.root.toggleAttribute('data-beat');
    this._schedule();
  }

  _schedule() {
    const { autoplay } = this.options;
    if (!autoplay || this._paused.size || this._timer || this.slides.length < 2) return;
    const wait = this._remaining ?? Number(autoplay);
    this._remaining = undefined;
    this._due = performance.now() + wait;
    this._timer = setTimeout(() => {
      this._timer = 0;
      const before = this.index;
      this._step(1, 'autoplay');
      if (this.index === before) this.pause(); // reached the end of a straight deck
    }, wait);
  }

  /* ---------------------------------------------------------------- input */

  _dragStart(e) {
    this._dragged = false;
    if (!this.options.drag || this.slides.length < 2 || e.button !== 0 || !e.isPrimary) return;
    if (e.target.closest('input, textarea, select, [contenteditable], [data-gd-no-drag]')) return;
    // Touch keeps vertical panning for the page, so a vertical deck is swiped sideways there.
    const vertical = this._effect.axis === 'y' && e.pointerType !== 'touch';
    const reach = this._effect.defaults ? clamp(this.options.spread, 0.3, 1) : 0.5;
    this._drag = {
      id: e.pointerId,
      vertical,
      from: vertical ? e.clientY : e.clientX,
      position: this._position,
      size: (vertical ? this._height : this._width) * reach,
      sign: !vertical && this._rtl ? -1 : 1,
      active: false,
      samples: [],
    };
  }

  _dragMove(e) {
    const drag = this._drag;
    if (!drag || e.pointerId !== drag.id) return;
    const moved = (drag.vertical ? e.clientY : e.clientX) - drag.from;
    if (!drag.active) {
      if (Math.abs(moved) < DRAG_THRESHOLD) return;
      drag.active = this._dragged = true;
      drag.position = this._position; // catches a deck that is still moving
      drag.from += moved;
      this.track.setPointerCapture?.(e.pointerId);
      this._stop();
      this._hold('drag');
      this.root.setAttribute('data-dragging', '');
      return;
    }
    let position = drag.position - (moved / drag.size) * drag.sign;
    if (!this._loops) {
      const last = this.slides.length - 1;
      if (position < 0) position *= 0.3;
      else if (position > last) position = last + (position - last) * 0.3;
    }
    this._position = position;
    drag.samples.push({ t: e.timeStamp, position });
    if (drag.samples.length > 5) drag.samples.shift();
    this._draw();
  }

  _dragEnd(e, cancelled = false) {
    const drag = this._drag;
    if (!drag || e.pointerId !== drag.id) return;
    this._drag = null;
    if (!drag.active) return;
    this.root.removeAttribute('data-dragging');
    const first = drag.samples[0];
    const last = drag.samples[drag.samples.length - 1];
    const recent = last && e.timeStamp - last.t < 80 && last.t > first.t;
    const velocity = recent && !cancelled ? (last.position - first.position) / (last.t - first.t) : 0;
    const start = Math.round(this._position);
    let target = clamp(Math.round(this._position + velocity * 220), start - 1, start + 1);
    if (!this._loops) target = clamp(target, 0, this.slides.length - 1);
    this._release('drag');
    this._moveTo(target, true, 'drag', true);
  }

  _click(e) {
    if (this._dragged) {
      this._dragged = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const active = this.slides[this.index];
    const toggle = e.target.closest('[data-gd-toggle]');
    if (toggle && active?.contains(toggle)) {
      this._toggle(active, !active.hasAttribute('data-open'));
      return;
    }
    if (active?.contains(e.target)) return;
    // Idle slides are inert, so a click on one lands on the track: find it by position.
    const hit = this.slides
      .filter((slide) => slide.style.visibility !== 'hidden')
      .sort((a, b) => b.style.zIndex - a.style.zIndex)
      .find((slide) => {
        const r = slide.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
    if (hit && hit !== active) this._goTo(this.slides.indexOf(hit), true, 'click');
  }

  _key(e) {
    if (!this.options.keyboard || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    const forward = this._rtl ? -1 : 1;
    const vertical = this._effect.axis === 'y';
    const actions = {
      ArrowRight: () => this._step(forward, 'keyboard'),
      ArrowLeft: () => this._step(-forward, 'keyboard'),
      Home: () => this._goTo(0, true, 'keyboard'),
      End: () => this._goTo(this.slides.length - 1, true, 'keyboard'),
      ...(vertical && {
        ArrowDown: () => this._step(1, 'keyboard'),
        ArrowUp: () => this._step(-1, 'keyboard'),
      }),
    };
    if (e.key === 'Escape') {
      const active = this.slides[this.index];
      if (active?.hasAttribute('data-open')) this._toggle(active, false);
      return;
    }
    if (!actions[e.key]) return;
    e.preventDefault();
    actions[e.key]();
  }

  _emit(name, detail) {
    this._handlers[name]?.forEach((handler) => handler({ ...detail, deck: this }));
    if (name === 'progress') return; // once per frame: too chatty for the DOM
    this.root.dispatchEvent(new CustomEvent(`glidedeck:${name}`, { bubbles: true, detail: { ...detail, deck: this } }));
  }
}

export default GlideDeck;
