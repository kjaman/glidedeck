# GlideDeck

[![npm](https://img.shields.io/npm/v/glidedeck)](https://www.npmjs.com/package/glidedeck) [![licence: MIT](https://img.shields.io/npm/l/glidedeck)](LICENSE)

A JavaScript card slider and carousel where cards pass softly through each other. The front card dissolves along one seam while the next one comes through it.

- Plain JavaScript, no dependencies, 7 kB gzipped
- Six effects, or write your own in one function
- Wrappers for React, Vue, Next.js and Laravel around the same engine
- A [separate edition for Wix](wix/README.md) that needs no coding
- CSS file, SCSS source and CSS variables
- Drag, touch, keyboard, autoplay, screen readers, reduced motion, right-to-left

[বাংলা](README.bn.md) · [npm](https://www.npmjs.com/package/glidedeck) · [Demo](https://kjaman.github.io/glidedeck/), or open `docs/index.html`

## Quick start

**On any page**

```html
<link rel="stylesheet" href="glidedeck.min.css">

<section class="gd" data-glidedeck='{"autoplay": 2600}'>
  <div class="gd__track">
    <article class="gd__slide"><img src="one.jpg" alt="…"></article>
    <article class="gd__slide"><img src="two.jpg" alt="…"></article>
    <article class="gd__slide"><img src="three.jpg" alt="…"></article>
  </div>
</section>

<script src="glidedeck.min.js"></script>
```

**With a bundler**

```bash
npm install glidedeck
```

```js
import { GlideDeck } from 'glidedeck';
import 'glidedeck/css';

const deck = new GlideDeck('#deck', { effect: 'fan' });
```

**React**

```jsx
import { GlideDeck, GlideCard } from 'glidedeck/react';
import 'glidedeck/css';

<GlideDeck autoplay={2600}>
  <GlideCard image="/one.jpg" label="First idea"><p>More about it</p></GlideCard>
  <GlideCard image="/two.jpg" label="Second idea" />
  <GlideCard image="/three.jpg" label="Third idea" />
</GlideDeck>
```

**Wix**

Open the [slide builder](https://kjaman.github.io/glidedeck/wix/), add your pictures and text, and paste the code it makes into your Wix site. The [Wix guide](wix/README.md) shows where.

## Guides

| Guide | For |
| --- | --- |
| [HTML and JavaScript](docs/javascript.md) | Plain pages, CDN files, the card markup |
| [CSS and SCSS](docs/styling.md) | Variables, SCSS settings, the theme mixin |
| [React](docs/react.md) | Props, ref, TypeScript |
| [Next.js](docs/nextjs.md) | Server Components, `next/image` |
| [Vue](docs/vue.md) | Props, events, Nuxt |
| [Laravel](docs/laravel.md) | Blade components, config, Livewire |
| [Wix](wix/README.md) | Separate edition: a no-code builder, Custom Element and Embed HTML |
| [Options, methods, events](docs/options.md) | Full reference |
| [Effects](docs/effects.md) | The six effects and how to write one |

## Effects

| Name | Motion |
| --- | --- |
| `pass` | Cards swap through a soft seam (default) |
| `shuffle` | The top card goes to the back of the pile |
| `fan` | Held like a hand of playing cards |
| `orbit` | All cards on one turning ring |
| `strip` | A calm row with peeking neighbours |
| `wheel` | Rolls up and down over a drum |

## Browser support

Chrome and Edge 120, Safari 16.4, Firefox 121 and newer. The limits are CSS container units, `color-mix()`, `inert` and `:dir()`.

## Licence

[MIT](LICENSE) © 2026 jaman. The demo site uses the Schibsted Grotesk typeface under the SIL Open Font License. The demo artwork was drawn for this project and is covered by the MIT licence too.
