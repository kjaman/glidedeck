<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GlideDeck in Laravel</title>
    @glidedeckStyles
    <style>body { margin: 0; min-height: 100vh; display: grid; align-items: center; font-family: system-ui, sans-serif; background: #e5e8d6; }</style>
</head>
<body>
    <x-glidedeck::deck effect="shuffle" :autoplay="2600" :arrows="true" aria-label="Ideas">
        @foreach ([['bulb', 'Grow a bright idea'], ['hourglass', 'Keep time on your side'], ['key', 'Unlock the next step']] as [$image, $label])
            <x-glidedeck::card :image="asset('images/'.$image.'.svg')" :label="$label">
                <p>This text opens behind the plus button.</p>
            </x-glidedeck::card>
        @endforeach
    </x-glidedeck::deck>
    @glidedeckScripts
</body>
</html>
