/**
 * An effect is a function that places ONE slide.
 *
 *   effect(d, ctx) => { x, y, scale, rotateX, rotateY, rotateZ, opacity, z, depth }
 *
 * d          signed distance from the active position. 0 = active, 1 = next,
 *            -1 = previous. It is fractional while the deck is moving.
 * ctx.count  number of slides          ctx.sides   visible neighbours per side
 * ctx.loop   is the deck looping       ctx.end     distance where a slide must be gone
 * ctx.o      the deck's options (spread, scale, tilt ...)
 *
 * x / y are in card widths / card heights, rotations in degrees. A higher z is
 * closer to the viewer. `depth` (0..1) fades the slide towards --gd-fog.
 *
 * Flags on the function:
 *   feather  dissolve the seam where the two front cards cross
 *   axis     'x' (default) or 'y'
 *   forward  measure d from 0 up to count - 1 instead of symmetrically
 *   defaults option defaults that suit this effect
 */
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
/** 0 while the slide is a visible neighbour, 1 once it has to be hidden. */
const leaving = (a, ctx) => clamp((a - ctx.sides) / Math.max(ctx.end - ctx.sides, 1e-6));

/** Two cards trade places through a soft seam; the rest tuck in behind. */
export function pass(d, ctx) {
  const { spread, scale, tilt } = ctx.o;
  const a = Math.abs(d);
  const side = Math.sign(d);
  const out = leaving(a, ctx);
  const near = Math.min(a, 1);
  // Slight bulge half way, so the pair opens up a little while crossing.
  const reach = near + 0.06 * Math.sin(Math.PI * near) + Math.max(0, Math.min(a, ctx.sides) - 1) * 0.55;
  return {
    x: side * spread * reach * (1 - smooth(out)),
    scale: lerp(1, scale, near) * 0.86 ** Math.max(0, a - 1),
    rotateY: -side * tilt * smooth(a / 0.5) * (1 - out),
    opacity: out >= 1 ? 0 : 1,
    z: -a,
    depth: clamp(a - 1) * 0.5,
  };
}
pass.feather = true;
pass.defaults = { spread: 0.435, scale: 0.7, tilt: 12, visible: 3 };

/** A pile of cards. The top one swings out and slides in at the back. */
export function shuffle(d, ctx) {
  const { spread, scale, tilt } = ctx.o;
  const last = Math.min(ctx.o.visible, ctx.count) - 1;
  const rest = (n) => {
    const k = Math.min(n, last);
    return { x: 0, y: -0.075 * k, scale: scale ** k, rotateZ: 0, depth: k * 0.16, opacity: n > last ? clamp(1 - (n - last) * 2) : 1 };
  };
  if (d >= 0) return { ...rest(d), z: -d };
  const t = Math.min(-d, 1);
  if (!ctx.loop) return { x: -t * spread * 1.2, rotateZ: -t * tilt, opacity: 1 - smooth(t), z: 1 };
  const back = rest(ctx.count - 1);
  const swing = Math.sin(Math.PI * t);
  const home = smooth((t - 0.4) / 0.6);
  return {
    x: -swing * spread,
    y: back.y * home,
    scale: lerp(1, back.scale, home),
    rotateZ: -swing * tilt,
    depth: back.depth * home,
    opacity: lerp(1, back.opacity, smooth((t - 0.5) / 0.5)),
    z: t < 0.5 ? 1 : -ctx.count,
  };
}
shuffle.forward = true;
shuffle.defaults = { spread: 1.05, scale: 0.92, tilt: 9, visible: 3 };

/** Held like a hand of playing cards. */
export function fan(d, ctx) {
  const { spread, scale, tilt } = ctx.o;
  const a = Math.abs(d);
  const angle = (d * tilt * Math.PI) / 180;
  const radius = spread / Math.sin((tilt * Math.PI) / 180);
  return {
    x: Math.sin(angle) * radius,
    y: (1 - Math.cos(angle)) * radius * 0.78,
    scale: scale ** a,
    rotateZ: d * tilt,
    opacity: 1 - smooth(leaving(a, ctx)),
    z: -a,
    depth: clamp(a * 0.14),
  };
}
fan.feather = true;
fan.defaults = { spread: 0.46, scale: 0.9, tilt: 11, visible: 5 };

/** Every slide on one ring that turns in depth. */
export function orbit(d, ctx) {
  const { spread, scale, tilt } = ctx.o;
  const angle = d * (ctx.loop ? (2 * Math.PI) / ctx.count : 0.9);
  const hidden = !ctx.loop && Math.abs(angle) > Math.PI;
  const front = (Math.cos(angle) + 1) / 2;
  return {
    x: Math.sin(angle) * spread,
    y: -0.06 * (1 - front),
    scale: lerp(scale, 1, front),
    rotateY: -Math.sin(angle) * tilt,
    opacity: hidden ? 0 : 1,
    z: front,
    depth: (1 - front) * 0.7,
  };
}
orbit.feather = true;
orbit.defaults = { spread: 0.95, scale: 0.5, tilt: 28, visible: 9 };

/** A flat strip with neighbours peeking in. The calmest one. */
export function strip(d, ctx) {
  const { spread, scale } = ctx.o;
  const a = Math.abs(d);
  return {
    x: d * spread,
    scale: lerp(1, scale, Math.min(a, 1)),
    opacity: 1 - smooth(leaving(a, ctx)),
    z: -a,
    depth: clamp(a) * 0.3,
  };
}
strip.defaults = { spread: 1.0, scale: 0.88, tilt: 0, visible: 5 };

/** `pass`, turned on its side: cards roll over a vertical drum. */
export function wheel(d, ctx) {
  const { spread, scale, tilt } = ctx.o;
  const a = Math.abs(d);
  const side = Math.sign(d);
  const out = leaving(a, ctx);
  const near = Math.min(a, 1);
  return {
    y: side * spread * (near + 0.06 * Math.sin(Math.PI * near)) * (1 - smooth(out)),
    scale: lerp(1, scale, near),
    rotateX: side * tilt * smooth(a / 0.6) * (1 - out),
    opacity: out >= 1 ? 0 : 1,
    z: -a,
    depth: near * 0.12,
  };
}
wheel.feather = true;
wheel.axis = 'y';
wheel.defaults = { spread: 0.3, scale: 0.74, tilt: 26, visible: 3 };

export const effects = { pass, shuffle, fan, orbit, strip, wheel };
