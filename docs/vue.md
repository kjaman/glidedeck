# Vue

Vue 3.5 or newer.

```vue
<script setup>
import { ref } from 'vue';
import { GlideCard, GlideDeck, GlideSlide } from 'glidedeck/vue';
import 'glidedeck/css';

const deck = ref(null);
</script>

<template>
  <GlideDeck ref="deck" effect="fan" :autoplay="2600" @change="({ index }) => console.log(index)">
    <GlideCard image="/bulb.svg" label="Grow a bright idea">
      <p>Opens behind the plus button.</p>
    </GlideCard>
    <GlideCard image="/key.svg" label="Unlock the next step" />
    <GlideSlide>Any markup you like</GlideSlide>
  </GlideDeck>
  <button @click="deck.next()">Next</button>
</template>
```

- **`GlideDeck`** takes every [option](options.md) as a prop (`:pause-on-hover="false"`) and emits `change` and `settle`.
- **The template ref** has `next()`, `prev()`, `goTo()`, `play()`, `pause()`, and `getDeck()` for the engine itself.
- **`GlideCard`** takes `image`, `alt`, `label`, `background` and `actionLabel`. The default slot goes in the panel, and the `media` slot replaces the image.

To register all three globally:

```js
import { GlideDeckPlugin } from 'glidedeck/vue';

app.use(GlideDeckPlugin);
```

In Nuxt, do that in a file in `plugins/` and add `'glidedeck/css'` to `css` in `nuxt.config`.
