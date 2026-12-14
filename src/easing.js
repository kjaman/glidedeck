/**
 * Easing helpers. An easing can be given as a function `(t) => number`
 * or as the four numbers of a CSS cubic-bezier.
 */
export function cubicBezier(x1, y1, x2, y2) {
  const axis = (a, b, m) => 3 * (1 - m) ** 2 * m * a + 3 * (1 - m) * m * m * b + m ** 3;
  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (axis(x1, x2, mid) < t) lo = mid;
      else hi = mid;
    }
    return axis(y1, y2, (lo + hi) / 2);
  };
}

/** Starts at full speed. Used after a drag or when a running move is interrupted. */
export const easeOut = (t) => 1 - (1 - t) ** 4;

export function toEasing(value) {
  if (typeof value === 'function') return value;
  if (Array.isArray(value) && value.length === 4) return cubicBezier(...value);
  throw new TypeError('[glidedeck] "easing" must be a function or an array of 4 numbers.');
}
