<script setup>
import { ref } from 'vue';
import { GlideCard, GlideDeck, GlideSlide } from 'glidedeck/vue';

const deck = ref(null);
const index = ref(0);
</script>

<template>
  <main>
    <GlideDeck ref="deck" effect="fan" :autoplay="2600" @change="(e) => (index = e.index)">
      <GlideCard image="/bulb.svg" label="Grow a bright idea">
        <p>This text opens behind the plus button.</p>
      </GlideCard>
      <GlideCard image="/hourglass.svg" label="Keep time on your side" />
      <GlideSlide style="display: grid; place-items: center; background: #fff">Any markup you like</GlideSlide>
    </GlideDeck>
    <p style="text-align: center">Slide {{ index + 1 }} <button @click="deck.next()">Next</button></p>
  </main>
</template>
