<?php

declare(strict_types=1);

namespace Reicon\Laravel;

use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;
use Reicon\Laravel\View\Components\Icon;

final class ReiconServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        $this->loadViewsFrom(__DIR__ . '/../resources/views', 'reicon');

        Blade::component('reicon', Icon::class);
        Blade::anonymousComponentPath(__DIR__ . '/../resources/views/components', 'reicon');

        if ($this->app->runningInConsole()) {
            $this->publishes([
                __DIR__ . '/../resources/svg' => public_path('vendor/reicon'),
            ], 'reicon-svg');
        }
    }
}
