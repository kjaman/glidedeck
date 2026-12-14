# Laravel

PHP 8.1 or newer.

```bash
composer require glidedeck/laravel
php artisan vendor:publish --tag=glidedeck-assets
```

The second command copies the script and stylesheet to `public/vendor/glidedeck`. No npm is needed.

```blade
<head>
    @glidedeckStyles
</head>
<body>
    <x-glidedeck::deck effect="pass" :autoplay="2600" aria-label="Our ideas">
        @foreach ($ideas as $idea)
            <x-glidedeck::card :image="$idea->image_url" :label="$idea->title">
                <p>{{ $idea->summary }}</p>
            </x-glidedeck::card>
        @endforeach

        <x-glidedeck::slide>Any markup you like</x-glidedeck::slide>
    </x-glidedeck::deck>

    @glidedeckScripts
</body>
```

- **`deck`** takes every [option](options.md). Write camelCase names with dashes: `:pause-on-hover="false"`. Other attributes land on the section.
- **`card`** takes `image`, `alt`, `label`, `background` and `action-label`. Its content goes in the panel.
- **`background`** is written into a `style` attribute, so never pass text typed by visitors.

To set options for every deck, publish the config and edit `config/glidedeck.php`:

```bash
php artisan vendor:publish --tag=glidedeck-config
```

`--tag=glidedeck-views` publishes the Blade components themselves.

After updating the package, publish the assets again with `--force`.

## Livewire

Put `wire:ignore` on the deck, so Livewire leaves the engine's attributes alone. With `wire:navigate`, start the decks of each new page:

```js
document.addEventListener('livewire:navigated', () => GlideDeck.init());
```

## Vite, or Inertia with React or Vue

Install the npm package instead (`npm install glidedeck`), import it in `resources/js/app.js`, and follow the [React](react.md) or [Vue](vue.md) guide.
