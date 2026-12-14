# CSS and SCSS

## CSS variables

Set them on `.gd` or on your own class.

| Variable | Default | What it does |
| --- | --- | --- |
| `--gd-card-w` | `clamp(190px, 52cqi, 376px)` | Card width. `cqi` is 1% of the deck's own width. `shuffle`, `fan` and `orbit` start smaller. |
| `--gd-card-ratio` | `0.777` | Card width divided by height |
| `--gd-radius` | 12.7% of the width | Corner radius |
| `--gd-fog` | `rgb(235 236 226)` | Colour that distant cards fade towards. Set it to your background. |
| `--gd-control` | `currentColor` | Dots and buttons |
| `--gd-control-bg` | 9% of the control colour | The bar behind them |
| `--gd-card-bg`, `--gd-card-ink`, `--gd-card-chip` | | Background, text, and pill colour of `.gd-card` |

```css
.team-deck {
  --gd-card-w: 280px;
  --gd-card-ratio: 1;
  --gd-fog: #101413;
}
```

The engine gives you two more per slide, to animate your own content: `--gd-d` (distance from the front, e.g. `-0.4`) and `--gd-depth` (0 to 1).

State attributes for selectors: `.gd__slide[data-state='active']`, `.gd__slide[data-open]`, `.gd[data-dragging]`, `.gd[data-playing]`.

Two things to know:

- A `box-shadow` on a card disappears for a moment as the card crosses another, because the seam is a CSS mask. A border inside the card is fine.
- `.gd` is `width: 100%` and measures itself, so inside a flex row give it or its parent a width.

## SCSS

```scss
@use 'glidedeck/scss' as glidedeck with (
  $card-width: 320px,
  $radius: 24px
);
```

| Setting | Default |
| --- | --- |
| `$card-width`, `$card-ratio`, `$radius`, `$fog` | As the variables above |
| `$controls-gap` | `28px` |
| `$include-card` | `true`. `false` leaves the card skin out. |
| `$include-controls` | `true`. `false` leaves the dots and buttons unstyled. |

The mixin writes the variables for one deck:

```scss
.team-deck {
  @include glidedeck.theme($card-width: 280px, $control: #2348e0);
}
```

Vite and webpack find the package by themselves. With the Sass command line, add `--load-path=node_modules`.
