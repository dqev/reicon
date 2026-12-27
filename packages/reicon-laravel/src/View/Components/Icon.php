<?php

declare(strict_types=1);

namespace Reicon\Laravel\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\Support\HtmlString;
use Illuminate\View\Component;
use Illuminate\View\ComponentAttributeBag;

final class Icon extends Component
{
    public function __construct(
        public string $name,
        public string $weight = 'Outline',
        public int|string $size = 24,
        public ?string $color = null,
    ) {}

    public function render(): View|HtmlString
    {
        $baseDir = realpath(dirname(__DIR__, 3) . '/resources/svg');
        if ($baseDir === false) {
            return new HtmlString('');
        }

        $safeName = preg_replace('/[^a-zA-Z0-9\-]/', '', $this->name) ?? '';
        if ($safeName === '') {
            return new HtmlString('');
        }

        $isFilled = strtolower($this->weight) === 'filled';
        $fileName = $isFilled ? "{$safeName}-filled.svg" : "{$safeName}.svg";
        $candidate = $baseDir . DIRECTORY_SEPARATOR . $fileName;

        if (!is_file($candidate) && $isFilled) {
            $candidate = $baseDir . DIRECTORY_SEPARATOR . "{$safeName}.svg";
        }

        $svgPath = realpath($candidate);
        if (
            $svgPath === false
            || !str_starts_with($svgPath, $baseDir . DIRECTORY_SEPARATOR)
            || !is_file($svgPath)
        ) {
            return new HtmlString('');
        }

        $svg = file_get_contents($svgPath);
        if ($svg === false) {
            return new HtmlString('');
        }

        $bag = $this->attributes ?? new ComponentAttributeBag();
        $attrs = $bag->merge([
            'xmlns' => 'http://www.w3.org/2000/svg',
            'viewBox' => '0 0 24 24',
            'fill' => 'none',
            'width' => (string) $this->size,
            'height' => (string) $this->size,
            'class' => 'reicon',
            'aria-hidden' => 'true',
        ]);

        if ($this->color !== null) {
            $safeColor = trim(preg_replace('/[;"\'\r\n<>]/', '', $this->color) ?? '');
            if ($safeColor !== '') {
                $existingStyle = trim((string) $attrs->get('style', ''));
                $mergedStyle = $existingStyle === ''
                    ? "color:{$safeColor};"
                    : "color:{$safeColor};{$existingStyle}";
                $rawAttrs = $attrs->getAttributes();
                $rawAttrs['style'] = $mergedStyle;
                $attrs = new ComponentAttributeBag($rawAttrs);
            }
        }

        $attrString = (string) $attrs;
        $svg = preg_replace_callback(
            '/^<svg\b[^>]*>/i',
            static fn (): string => "<svg {$attrString}>",
            trim($svg),
            1,
        ) ?? $svg;

        return new HtmlString($svg);
    }
}
