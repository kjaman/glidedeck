# Next.js

Next.js 14 or newer, App Router or Pages Router.

```jsx
// app/layout.js
import 'glidedeck/css';
```

```jsx
// app/page.js
import { GlideCard, GlideDeck } from 'glidedeck/next';
import bulb from './bulb.png';

export default function Page() {
  return (
    <GlideDeck autoplay={2600}>
      <GlideCard image={bulb} alt="" label="Grow a bright idea" priority />
      <GlideCard image="/key.png" label="Unlock the next step" />
      <GlideCard image="/plane.png" label="Ship it before lunch" />
    </GlideDeck>
  );
}
```

The components are marked `'use client'`, so a Server Component can use them directly. The server sends the first three cards already in place, and nothing shifts when the script starts.

`glidedeck/next` differs from [`glidedeck/react`](react.md) in one way: `GlideCard` uses `next/image`. It also takes `sizes` and `priority`. Pass `priority` to the first card only.

Functions cannot cross from a Server to a Client Component. If you need `onChange`, a `ref`, or a custom effect, put the deck in a file that starts with `'use client'`.

`next/image` refuses SVG files by default. For those, use `GlideCard` from `glidedeck/react`.
