# Options, methods, events

## Options

| Name | Default | What it does |
| --- | --- | --- |
| `effect` | `'pass'` | `pass`, `shuffle`, `fan`, `orbit`, `strip`, `wheel`, or a function |
| `start` | `0` | Index of the first active slide |
| `loop` | `true` | Runs endlessly with three or more slides. With two it rewinds. |
| `autoplay` | `false` | Milliseconds from the start of one move to the start of the next |
| `speed` | `1240` | Length of one move in milliseconds |
| `easing` | `[0.4, 0, 0.1, 1]` | Four cubic-bezier numbers, or `(t) => number` |
| `visible` | per effect | Cards shown at once |
| `spread` | per effect | Distance to the neighbours in card widths (card heights for `wheel`) |
| `scale` | per effect | Size of the neighbours, 0 to 1 |
| `tilt` | per effect | Rotation in degrees |
| `feather` | `0.16` | Softness of the crossing seam in card widths, 0 for a hard edge. Used by `pass`, `fan`, `orbit` and `wheel`. |
| `drag` | `true` | Mouse, pen and touch |
| `keyboard` | `true` | Arrow keys, Home and End while focus is inside the deck |
| `pauseOnHover` | `true` | Holds autoplay while the mouse is over the deck |
| `arrows` | `false` | Previous and next buttons |
| `dots` | `true` | One dot per slide. The active one fills up during autoplay. |
| `playButton` | `'auto'` | `'auto'` shows it when autoplay is on. `true` or `false` forces it. |
| `labels` | see below | Texts for screen readers |

Defaults that depend on the effect:

| Effect | `spread` | `scale` | `tilt` | `visible` |
| --- | --- | --- | --- | --- |
| `pass` | 0.435 | 0.7 | 12 | 3 |
| `shuffle` | 1.05 | 0.92 | 9 | 3 |
| `fan` | 0.46 | 0.9 | 11 | 5 |
| `orbit` | 0.95 | 0.5 | 28 | all |
| `strip` | 1 | 0.88 | unused | 5 |
| `wheel` | 0.3 | 0.74 | 26 | 3 |

Labels can be translated one at a time. `{n}` and `{total}` are filled in.

```js
new GlideDeck('#deck', {
  labels: {
    deck: 'স্লাইড শো',
    slide: '{total}টির মধ্যে {n} নম্বর',
    goTo: '{n} নম্বর স্লাইডে যান',
    previous: 'আগের স্লাইড',
    next: 'পরের স্লাইড',
    play: 'চালু করুন',
    pause: 'থামান',
  },
});
```

## Methods

| Method | What it does |
| --- | --- |
| `next()`, `prev()` | One slide forward or back |
| `goTo(index, { animate: true })` | Moves to a slide, the short way round when looping |
| `play()`, `pause()` | Starts or stops autoplay |
| `update(options)` | Changes options while running |
| `refresh()` | Re-reads the slides. Adding or removing a slide triggers it for you. |
| `on(name, handler)` | Listens to an event and returns a function that stops listening |
| `off(name, handler)` | Stops listening |
| `destroy()` | Removes the deck and gives the markup back as it was |

Read-only: `index`, `count`, `isPlaying`, `slides`, `options`, `root`.

## Events

| Name | When | Data |
| --- | --- | --- |
| `change` | A move starts. `index` is already the new slide. | `index`, `previous`, `source` |
| `settle` | The move has finished | `index` |
| `progress` | Every frame while moving | `position`, `index` |
| `play`, `pause` | Autoplay was switched on or off | |

`source` is `api`, `autoplay`, `arrow`, `dot`, `drag`, `click` or `keyboard`. Every event also carries `deck`.

All except `progress` are sent as bubbling DOM events too, named `glidedeck:change` and so on, with the data in `event.detail`.

## Accessibility

- Cards at the side are `inert`: not focusable and not read out.
- With "reduce motion" on, moves are instant and autoplay waits for the play button.
- Autoplay holds on hover, on keyboard focus, while a panel is open, off screen and in a background tab.
- If you hide `playButton`, offer another way to stop the motion. WCAG 2.2.2 asks for one.
- Name each deck: set `aria-label` on the section or use `labels.deck`.
