@props([
    'effect' => null, 'start' => null, 'loop' => null, 'autoplay' => null, 'speed' => null,
    'easing' => null, 'visible' => null, 'spread' => null, 'scale' => null, 'tilt' => null,
    'feather' => null, 'drag' => null, 'keyboard' => null, 'pauseOnHover' => null,
    'arrows' => null, 'dots' => null, 'playButton' => null, 'labels' => null,
])
@php
    $options = array_merge(config('glidedeck.options', []), array_filter(compact(
        'effect', 'start', 'loop', 'autoplay', 'speed', 'easing', 'visible', 'spread', 'scale', 'tilt',
        'feather', 'drag', 'keyboard', 'pauseOnHover', 'arrows', 'dots', 'playButton', 'labels',
    ), fn ($value) => $value !== null));
@endphp
<section {{ $attributes->class('gd')->merge([
    'data-effect' => $options['effect'] ?? 'pass',
    'data-glidedeck' => json_encode((object) $options, JSON_THROW_ON_ERROR),
]) }}>
    <div class="gd__track">{{ $slot }}</div>
    <div class="gd__controls"></div>
</section>
