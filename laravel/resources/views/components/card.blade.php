@props(['image' => null, 'alt' => '', 'label' => null, 'background' => null, 'actionLabel' => null])
@php($panel = 'gd-panel-'.\Illuminate\Support\Str::random(8))
<article {{ $attributes->class('gd__slide') }}>
    <div class="gd-card" @if ($background) style="--gd-card-bg: {{ $background }}" @endif>
        @if ($image)
            <img class="gd-card__media" src="{{ $image }}" alt="{{ $alt }}" draggable="false">
        @endif
        @if ($slot->hasActualContent())
            <div class="gd-card__panel" id="{{ $panel }}">{{ $slot }}</div>
        @endif
        <div class="gd-card__bar">
            @if ($label)
                <span class="gd-card__label">{{ $label }}</span>
            @endif
            @if ($slot->hasActualContent())
                <button type="button" class="gd-card__action" data-gd-toggle aria-expanded="false" aria-controls="{{ $panel }}" aria-label="{{ $actionLabel ?? 'More about '.($label ?? 'this slide') }}">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
                </button>
            @endif
        </div>
    </div>
</article>
