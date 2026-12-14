import { defineComponent, h, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { GlideDeck as Engine, optionNames } from './glidedeck.js';

// `default: undefined` matters: without it Vue turns a missing Boolean into false.
const props = Object.fromEntries(optionNames.map((name) => [name, { type: null, default: undefined }]));
for (const name of ['loop', 'drag', 'keyboard', 'pauseOnHover', 'arrows', 'dots']) props[name].type = Boolean;
props.playButton.type = [Boolean, String];

/**
 * <GlideDeck effect="pass" :autoplay="2600" @change="…">
 *   <GlideCard … /> or <GlideSlide>anything</GlideSlide>
 * </GlideDeck>
 */
export const GlideDeck = defineComponent({
  name: 'GlideDeck',
  props,
  emits: ['change', 'settle'],
  setup(props, { slots, emit, expose }) {
    const root = ref(null);
    let deck = null;

    onMounted(() => {
      deck = new Engine(root.value, { ...props });
      deck.on('change', (e) => emit('change', e));
      deck.on('settle', (e) => emit('settle', e));
    });
    onBeforeUnmount(() => {
      deck?.destroy();
      deck = null;
    });
    watch(
      () => ({ ...props }),
      (now, before) => {
        const changed = optionNames.some((name) =>
          typeof now[name] === 'function' ? now[name] !== before[name] : JSON.stringify(now[name]) !== JSON.stringify(before[name]),
        );
        if (changed) deck?.update(now);
      },
      { deep: true },
    );

    expose({
      next: () => deck?.next(),
      prev: () => deck?.prev(),
      goTo: (index, options) => deck?.goTo(index, options),
      play: () => deck?.play(),
      pause: () => deck?.pause(),
      getDeck: () => deck,
    });

    return () =>
      h('section', { ref: root, class: 'gd', 'data-effect': typeof props.effect === 'function' ? props.effect.name : (props.effect ?? 'pass') }, [
        h('div', { class: 'gd__track' }, slots.default?.()),
        h('div', { class: 'gd__controls' }),
      ]);
  },
});

/** One slide with your own markup. */
export const GlideSlide = defineComponent({
  name: 'GlideSlide',
  setup: (_, { slots }) => () => h('article', { class: 'gd__slide' }, slots.default?.()),
});

/** A ready-made slide: artwork, label and, when the slot is used, a "+" that opens it. */
export const GlideCard = defineComponent({
  name: 'GlideCard',
  props: {
    image: String,
    alt: { type: String, default: '' },
    label: String,
    background: String,
    actionLabel: String,
  },
  setup(props, { slots }) {
    const id = useId();
    return () =>
      h('article', { class: 'gd__slide' }, [
        h('div', { class: 'gd-card', style: props.background ? { '--gd-card-bg': props.background } : undefined }, [
          slots.media?.() ?? (props.image ? h('img', { class: 'gd-card__media', src: props.image, alt: props.alt, draggable: false }) : null),
          slots.default ? h('div', { class: 'gd-card__panel', id }, slots.default()) : null,
          h('div', { class: 'gd-card__bar' }, [
            props.label ? h('span', { class: 'gd-card__label' }, props.label) : null,
            slots.default
              ? h(
                  'button',
                  {
                    type: 'button',
                    class: 'gd-card__action',
                    'data-gd-toggle': '',
                    'aria-expanded': 'false',
                    'aria-controls': id,
                    'aria-label': props.actionLabel ?? `More about ${props.label ?? 'this slide'}`,
                  },
                  [
                    h(
                      'svg',
                      { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'aria-hidden': 'true' },
                      [h('path', { d: 'M12 5v14M5 12h14' })],
                    ),
                  ],
                )
              : null,
          ]),
        ]),
      ]);
  },
});

/** app.use(GlideDeckPlugin) registers all three components globally. */
export const GlideDeckPlugin = {
  install(app) {
    for (const component of [GlideDeck, GlideSlide, GlideCard]) app.component(component.name, component);
  },
};

export default GlideDeck;
