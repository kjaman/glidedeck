<?php

namespace GlideDeck\Laravel;

use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;

class GlideDeckServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__.'/../config/glidedeck.php', 'glidedeck');
    }

    public function boot(): void
    {
        // <x-glidedeck::deck>, <x-glidedeck::slide> and <x-glidedeck::card>
        $this->loadViewsFrom(__DIR__.'/../resources/views', 'glidedeck');

        Blade::directive('glidedeckStyles', fn () => "<?php echo '<link rel=\"stylesheet\" href=\"'.e(asset(config('glidedeck.assets').'/glidedeck.min.css')).'\">'; ?>");
        Blade::directive('glidedeckScripts', fn () => "<?php echo '<script src=\"'.e(asset(config('glidedeck.assets').'/glidedeck.min.js')).'\" defer></script>'; ?>");

        if ($this->app->runningInConsole()) {
            $dist = __DIR__.'/../../dist';

            $this->publishes([
                $dist.'/glidedeck.min.js' => public_path('vendor/glidedeck/glidedeck.min.js'),
                $dist.'/glidedeck.min.css' => public_path('vendor/glidedeck/glidedeck.min.css'),
            ], ['glidedeck-assets', 'laravel-assets']);

            $this->publishes([
                __DIR__.'/../config/glidedeck.php' => config_path('glidedeck.php'),
            ], 'glidedeck-config');

            $this->publishes([
                __DIR__.'/../resources/views' => resource_path('views/vendor/glidedeck'),
            ], 'glidedeck-views');
        }
    }
}
