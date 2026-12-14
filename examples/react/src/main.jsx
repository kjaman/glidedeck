import { StrictMode, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { GlideCard, GlideDeck, GlideSlide } from 'glidedeck/react';
import 'glidedeck/css';

function App() {
  const deck = useRef(null);
  const [index, setIndex] = useState(0);
  return (
    <main>
      <GlideDeck ref={deck} autoplay={2600} onChange={(e) => setIndex(e.index)}>
        <GlideCard image="/bulb.svg" label="Grow a bright idea">
          <p>This text opens behind the plus button.</p>
        </GlideCard>
        <GlideCard image="/hourglass.svg" label="Keep time on your side" />
        <GlideSlide style={{ display: 'grid', placeItems: 'center', background: '#fff' }}>Any markup you like</GlideSlide>
      </GlideDeck>
      <p style={{ textAlign: 'center' }}>
        Slide {index + 1} <button onClick={() => deck.current.next()}>Next</button>
      </p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
