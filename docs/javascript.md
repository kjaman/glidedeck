# HTML and JavaScript

## Files

| File | Use |
| --- | --- |
| `dist/glidedeck.min.js` | Script tag. Adds `window.GlideDeck` and starts every `[data-glidedeck]`. |
| `dist/glidedeck.js` | ES module, for `import`. |
| `dist/glidedeck.cjs` | CommonJS, for `require`. |
| `dist/glidedeck.css`, `.min.css` | The stylesheet. |

## Markup

```html
<section class="gd" id="deck" aria-label="Our ideas">
  <div class="gd__track">
    <article class="gd__slide">anything</article>
    <article class="gd__slide">anything</article>
    <article class="gd__slide">anything</article>
  </div>
</section>
```

A slide that holds a single `<img>` is filled by it. The controls are added after the track. To place them yourself, put an empty `<div class="gd__controls"></div>` anywhere inside the section.

## Starting a deck

With the script tag, add `data-glidedeck`. Its value is JSON with the options, or nothing for the defaults:

```html
<section class="gd" data-glidedeck='{"effect": "orbit", "arrows": true}'>
```

Content added to the page later is started with `GlideDeck.init()`. Decks that already run are skipped.

From JavaScript, leave the attribute out:

```js
const deck = new GlideDeck('#deck', { autoplay: 2600 });
```

`GlideDeck.get('#deck')` returns the deck running on an element, or `null`.

## The card skin

Optional. It gives a slide artwork, a label, and a plus button that opens a panel.

```html
<article class="gd__slide">
  <div class="gd-card" style="--gd-card-bg: linear-gradient(#d5f3e3, #fdeedd)">
    <img class="gd-card__media" src="bulb.svg" alt="">
    <div class="gd-card__panel" id="more-1"><p>The longer story.</p></div>
    <div class="gd-card__bar">
      <span class="gd-card__label">Grow a bright idea</span>
      <button type="button" class="gd-card__action" data-gd-toggle
              aria-expanded="false" aria-controls="more-1" aria-label="More about this idea">+</button>
    </div>
  </div>
</article>
```

`data-gd-toggle` works on any button in any slide. It toggles `data-open` on the slide, and autoplay waits while a panel is open. Escape closes it.

Put `data-gd-no-drag` on an element that should not start a drag, such as a map.
