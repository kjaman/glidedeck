import { GlideCard, GlideDeck } from 'glidedeck/next';

// A Server Component: the first paint already shows the cards in place.
export default function Page() {
  return (
    <GlideDeck autoplay={2600}>
      <GlideCard image="/bulb.svg" label="Grow a bright idea" priority>
        <p>This text opens behind the plus button.</p>
      </GlideCard>
      <GlideCard image="/hourglass.svg" label="Keep time on your side" />
      <GlideCard image="/key.svg" label="Unlock the next step" />
    </GlideDeck>
  );
}
