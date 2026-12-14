# Effects

Switch with the `effect` option. The markup stays the same.

| Name | Good for |
| --- | --- |
| `pass` | Three to five strong images. The signature effect. |
| `shuffle` | Testimonials and tips, where only one card matters at a time |
| `fan` | Five or more similar cards |
| `orbit` | Showing that the set has a fixed size. Four to eight slides. |
| `strip` | Product rows and anything that should stay calm |
| `wheel` | Tall, narrow spaces |

## Write your own

An effect is a function that places one slide. It is called for every slide on every frame.

```js
function drop(d, { o }) {
  const far = Math.abs(d);
  return {
    x: d * o.spread,
    y: -Math.min(far, 1) * 0.12,
    rotateZ: d * o.tilt,
    opacity: 1 - Math.min(far / 2, 1),
    z: -far,
  };
}
drop.defaults = { spread: 0.8, tilt: 6, visible: 5 };
drop.feather = true;

new GlideDeck('#deck', { effect: drop });
```

`d` is the slide's distance from the front: `0` is active, `1` is next, `-1` is previous. While moving it is a fraction.

Everything you return is optional:

| Key | Unit |
| --- | --- |
| `x`, `y` | Card widths, card heights |
| `scale` | 1 is full size |
| `rotateX`, `rotateY`, `rotateZ` | Degrees |
| `opacity` | 0 to 1 |
| `z` | Stacking order, higher is closer |
| `depth` | 0 to 1, fades the card towards `--gd-fog` |

The second argument holds `o` (the options), `count`, `loop`, `sides` (visible neighbours per side) and `end` (the distance at which a slide must be out of sight).

Properties you can set on the function:

| Property | Meaning |
| --- | --- |
| `defaults` | Option defaults for this effect |
| `feather` | `true` softens the seam where the two front cards cross |
| `axis` | `'y'` for a vertical effect: drag and arrow keys follow |
| `forward` | `true` measures `d` from 0 to `count - 1`, as a pile needs |

**When looping, a slide jumps from one end to the other at `d = count / 2`.** It has to be invisible or covered there, so bring `opacity` to 0 by `end`.

To use an effect by name, also in `data-glidedeck` and Blade, register it before the decks start:

```js
import { effects } from 'glidedeck';

effects.drop = drop;
```
