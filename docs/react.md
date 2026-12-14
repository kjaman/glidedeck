# React

React 18 or newer.

```bash
npm install glidedeck
```

```jsx
import { useRef } from 'react';
import { GlideCard, GlideDeck, GlideSlide } from 'glidedeck/react';
import 'glidedeck/css';

export function Ideas() {
  const deck = useRef(null);
  return (
    <>
      <GlideDeck ref={deck} effect="pass" autoplay={2600} onChange={({ index }) => console.log(index)}>
        <GlideCard image="/bulb.svg" label="Grow a bright idea">
          <p>Opens behind the plus button.</p>
        </GlideCard>
        <GlideCard image="/key.svg" label="Unlock the next step" />
        <GlideSlide>Any markup you like</GlideSlide>
      </GlideDeck>
      <button onClick={() => deck.current.next()}>Next</button>
    </>
  );
}
```

- **`GlideDeck`** takes every [option](options.md) as a prop, plus `onChange`, `onSettle` and normal attributes such as `className`. Changing a prop updates the running deck.
- **`ref`** is the engine itself, with all its [methods](options.md#methods).
- **`GlideCard`** takes `image`, `alt`, `label`, `background`, `actionLabel` and `media` (an element used instead of the image). Its children go in the panel. Without children there is no plus button.
- **`GlideSlide`** is an empty slide.

Slides can come from state: add or remove them and the deck follows, keeping the active one. Give them stable keys.

Define a custom effect or easing function outside the component. A new function on every render would restart the deck every time.

TypeScript definitions are included.
