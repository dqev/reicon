import type { ApplyIconInput, ApplyIconOutput, Framework, IconEntry, IconWeight } from './types.js';

function weightProp(weight: IconWeight, framework: Framework): string {
  if (weight === 'Outline') return '';
  if (framework === 'html') return ' weight="filled"';
  return ` weight="${weight}"`;
}

function sizeProp(size: number, framework: Framework): string {
  if (framework === 'vue' || framework === 'nuxt') return ` :size="${size}"`;
  if (framework === 'html' || framework === 'laravel') return ` size="${size}"`;
  if (framework === 'angular') return ` [size]="${size}"`;
  if (
    framework === 'svelte' ||
    framework === 'react' ||
    framework === 'react-native' ||
    framework === 'astro' ||
    framework === 'hono' ||
    framework === 'solid' ||
    framework === 'preact' ||
    framework === 'qwik'
  ) {
    return ` size={${size}}`;
  }
  return ` width="${size}" height="${size}"`;
}

function colorProp(color: string, framework: Framework): string {
  if (framework === 'vue' || framework === 'nuxt' || framework === 'html' || framework === 'angular' || framework === 'laravel') {
    return ` color="${color}"`;
  }
  if (
    framework === 'svelte' ||
    framework === 'react' ||
    framework === 'react-native' ||
    framework === 'astro' ||
    framework === 'hono' ||
    framework === 'solid' ||
    framework === 'preact' ||
    framework === 'qwik'
  ) {
    const val = color === 'currentColor' ? 'currentColor' : `"${color}"`;
    return ` color={${val}}`;
  }
  return ` color="${color}"`;
}

function camelCase(str: string): string {
  return str.replace(/-([a-z0-9])/g, (_, ch: string) => ch.toUpperCase());
}

export function generateCode(
  icon: IconEntry,
  input: Omit<ApplyIconInput, 'framework'> & { framework: Framework },
): ApplyIconOutput | { error: string } {
  const size = input.size ?? 24;
  const color = input.color ?? 'currentColor';
  const component = input.componentName ?? icon.pascal;
  const weight = input.weight;
  const weightData = icon.weights[weight];
  const hasColor = input.color !== undefined;

  if (!weightData) {
    return { error: `Icon "${icon.name}" does not have a ${weight} weight.` };
  }

  const colorAttr = (framework: Framework) =>
    hasColor ? colorProp(color, framework) : '';

  switch (input.framework) {
    case 'react':
    case 'react-native':
    case 'vue':
    case 'svelte':
    case 'astro':
    case 'hono':
    case 'solid':
    case 'preact':
    case 'qwik': {
      const pkg = `reicon-${input.framework}`;
      const importStatement = `import { ${component} } from '${pkg}';`;
      const props = [
        sizeProp(size, input.framework),
        colorAttr(input.framework),
        weightProp(weight, input.framework),
      ].join('');
      const docsSnippet = `<${component}${props} />`;
      return { importStatement, docsSnippet };
    }
    case 'nuxt': {
      const importStatement = `// nuxt.config.ts: modules: ['reicon-nuxt']`;
      const props = [
        sizeProp(size, 'nuxt'),
        colorAttr('nuxt'),
        weightProp(weight, 'nuxt'),
      ].join('');
      const docsSnippet = `<Reicon${component}${props} />`;
      return { importStatement, docsSnippet };
    }
    case 'angular': {
      const importStatement = `import { ${component}Component } from 'reicon-angular';`;
      const props = [
        sizeProp(size, 'angular'),
        colorAttr('angular'),
        weightProp(weight, 'angular'),
      ].join('');
      const docsSnippet = `<ri-${icon.name}${props}></ri-${icon.name}>`;
      return { importStatement, docsSnippet };
    }
    case 'sprite': {
      const href = weight === 'Filled' ? `#reicon-${icon.name}-filled` : `#reicon-${icon.name}`;
      const importStatement = `<link rel="stylesheet" href="node_modules/reicon-sprite/reicon.css" />`;
      const docsSnippet = `<svg class="reicon" width="${size}" height="${size}"><use href="/reicon.svg${href}"></use></svg>`;
      return { importStatement, docsSnippet };
    }
    case 'vanilla': {
      const importStatement = `import { ${component} } from 'reicon';`;
      const opts = [`size: ${size}`];
      if (hasColor) opts.push(`color: '${color}'`);
      if (weight !== 'Outline') opts.push(`weight: '${weight}'`);
      const docsSnippet = `${component}({ ${opts.join(', ')} })`;
      return { importStatement, docsSnippet };
    }
    case 'html': {
      const importStatement = '<script src="https://unpkg.com/reicon/cdn/reicon.js"></script>';
      const props = [
        ` icon="${icon.name}"`,
        sizeProp(size, 'html'),
        colorAttr('html'),
        weightProp(weight, 'html'),
      ].join('');
      const docsSnippet = `<re-icon${props}></re-icon>`;
      return { importStatement, docsSnippet };
    }
    case 'flutter': {
      const field = camelCase(icon.name);
      const ns = weight === 'Filled' ? 'filled' : 'outline';
      const importStatement = `import 'package:reicon_flutter/reicon_flutter.dart';`;
      const colorArg = hasColor ? `, color: '${color}'` : '';
      const docsSnippet = `reiconSvg(Reicon.${ns}.${field}, size: ${size}${colorArg})`;
      return { importStatement, docsSnippet };
    }
    case 'compose': {
      const importStatement = `import dev.reicon.${component}`;
      const docsSnippet = `ReiconIcon(${component}.${weight}, contentDescription = "${component}")`;
      return { importStatement, docsSnippet };
    }
    case 'swift': {
      const field = camelCase(icon.name);
      const w = weight === 'Filled' ? '.filled' : '.outline';
      const importStatement = `import Reicon`;
      const docsSnippet = `ReiconIcon(Reicon.${field}, size: ${size}, weight: ${w})`;
      return { importStatement, docsSnippet };
    }
    case 'laravel': {
      const importStatement = `{{-- composer require reicon/reicon-laravel --}}`;
      const props = [
        ` name="${icon.name}"`,
        sizeProp(size, 'laravel'),
        colorAttr('laravel'),
        weightProp(weight, 'laravel'),
      ].join('');
      const docsSnippet = `<x-reicon${props} />`;
      return { importStatement, docsSnippet };
    }
    case 'rails': {
      const importStatement = `<%# gem "reicon-rails" %>`;
      const opts = [`size: ${size}`];
      if (hasColor) opts.push(`color: "${color}"`);
      if (weight === 'Filled') opts.push('weight: :filled');
      const docsSnippet = `<%= reicon("${icon.name}", ${opts.join(', ')}) %>`;
      return { importStatement, docsSnippet };
    }
    case 'blazor': {
      const importStatement = `@using Reicon.Blazor`;
      const props = [
        ` Name="${icon.name}"`,
        ` Size="${size}"`,
        hasColor ? ` Color="${color}"` : '',
        weight === 'Filled' ? ' Weight="ReiconWeight.Filled"' : '',
      ].join('');
      const docsSnippet = `<ReiconIcon${props} />`;
      return { importStatement, docsSnippet };
    }
    case 'svg': {
      const importStatement = '';
      const docsSnippet = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${weightData.viewBox}" fill="none">${weightData.code}</svg>`;
      return { importStatement, docsSnippet };
    }
    default:
      return { error: `Unknown framework: ${input.framework}` };
  }
}

export function buildSvgMarkup(icon: IconEntry, weight: IconWeight): string | { error: string } {
  const weightData = icon.weights[weight];
  if (!weightData) {
    return { error: `Icon "${icon.name}" does not have a ${weight} weight.` };
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${weightData.viewBox}" fill="none">${weightData.code}</svg>`;
}
