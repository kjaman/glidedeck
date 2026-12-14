/** Script-tag build: exposes window.GlideDeck and starts every [data-glidedeck]. */
import { GlideDeck, cubicBezier, defaults, effects } from './glidedeck.js';

Object.assign(GlideDeck, { cubicBezier, defaults, effects });
window.GlideDeck = GlideDeck;

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => GlideDeck.init());
else GlideDeck.init();
