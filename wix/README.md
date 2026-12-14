# GlideDeck for Wix

One file, `glidedeck-wix.js`, that adds a `<glide-deck>` element to a Wix site. This folder stands on its own: it has its own version, build and tests, and nothing in the npm or Composer package depends on it.

[বাংলা](README.bn.md)

## The easy way

Open the [slide builder](https://kjaman.github.io/glidedeck/wix/) (the same page as `builder.html` in this folder). Fill in your slides, watch the preview, and copy the code it makes.

There are two ways to put it on a site:

| | Embed HTML | Custom Element |
| --- | --- | --- |
| Wix plan | Wix states no requirement | Premium, own domain, no Wix ads |
| Where it runs | In a frame of fixed size | In the page itself |
| Height | You drag the box; the cards shrink to fit | Takes the height it needs |
| Links | Open in a new tab | Open in the same tab, or a new one with `newTab` |
| Velo code | No | Yes |

### Embed HTML

1. Wix Editor: **Add Elements → Embed Code → Popular Embeds → Embed HTML**. Wix Studio: **Add Elements → Embed & Social → Embed Code**.
2. **Enter Code**, paste the code from the builder, **Apply**.
3. Drag the box to size. About 620 px high suits a computer, 460 px a phone.

### Custom Element

1. Wix Editor: **Add Elements → Embed Code → Custom Element**. Wix Studio: **Add Elements → Embed & Social → Custom Element**.
2. **Choose Source → Server URL**:
   ```
   https://cdn.jsdelivr.net/gh/kjaman/glidedeck@wix-1.0.0/wix/glidedeck-wix.js
   ```
3. Tag name: `glide-deck`
4. **Set Attributes → New Attribute**: name `config`, value from the builder.

Until `config` is set, the element shows three sample cards. If your editor has no **Set Attributes**, set `config` with Velo as below.

## The config

```json
{
  "effect": "fan",
  "autoplay": 2600,
  "background": "#ffffff",
  "slides": [
    { "image": "https://static.wixstatic.com/media/…", "alt": "A light bulb", "label": "Grow a bright idea", "text": "Opens behind the plus button." },
    { "image": "https://static.wixstatic.com/media/…", "label": "Shop now", "link": "/shop" }
  ]
}
```

**Each slide:** `image`, `alt`, `label`, `text`, `link`, `linkText`, `newTab`, `background`, `color`, `actionLabel`. All are optional. With `text`, the link sits in the panel. Without it, the label is the link.

**Look:** `background`, `fog` (what side cards fade towards, normally the background), `color` (buttons and dots), `font`, `cardWidth`, `cardRatio` (width divided by height), `radius`, `padding`.

**Motion:** every [GlideDeck option](../docs/options.md) that fits in JSON, such as `effect`, `autoplay`, `arrows`, `loop` and `labels`.

Text is shown as text. HTML in it is not run.

## Slides from a Wix collection (Velo)

```js
import wixData from 'wix-data';

$w.onReady(async () => {
  const { items } = await wixData.query('Slides').find();
  $w('#customElement1').setAttribute('config', JSON.stringify({
    effect: 'pass',
    autoplay: 2600,
    slides: items.map((item) => ({ image: item.image, label: item.title, text: item.text })),
  }));

  $w('#customElement1').on('change', (event) => console.log(event.detail.index));
});
```

`wix:image://` addresses from a collection are converted for you. `setAttribute('index', '2')` moves to the third slide. The events are `change` and `settle`.

To host the file inside your site instead of on the CDN, put it in **Public → custom-elements** and choose **Velo File** as the source.

## Changing it

```bash
npm install        # once, in the main folder
cd wix
npm run build
npm test
```

A release is a git tag such as `wix-1.0.1`. Change the version in `wix/package.json` and in the addresses in `builder.html`, both guides and `docs/assets/site.js`. Sites keep the version in their address until it is changed there.

## Not tested yet

The element was tested in a browser, also inside a sandboxed frame like the one Wix uses, but not yet on a live Wix site.
