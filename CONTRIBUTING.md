# Contributing

```bash
npm install
npm run build   # writes dist/ and the copies in docs/assets/
npm test
npm run docs    # http://localhost:4190
```

| Folder | Contents |
| --- | --- |
| `src/` | Engine, effects and the React, Next.js and Vue wrappers. Plain JavaScript. |
| `scss/` | The stylesheet. `dist/*.css` is compiled from it. |
| `types/` | Hand-written TypeScript definitions. Update them with the options. |
| `laravel/` | Service provider, config and Blade components. |
| `docs/` | The demo site and the guides. |
| `examples/` | One small project per framework. |

Edit `src/` and `scss/`, never `dist/`. Do commit `dist/`: Composer users get their files from it.

A new effect goes in `src/effects.js`. The tests then check every effect with 3, 4, 5 and 8 slides for visible jumps. Also add its name to `EffectName` in `types/glidedeck.d.ts`.
