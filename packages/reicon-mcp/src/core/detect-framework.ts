import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Framework } from './types.js';

export interface FrameworkDetection {
  framework: Framework;
  packageName: string;
  installCommand: string;
  installed: boolean;
  confidence: 'high' | 'medium' | 'low';
  evidence: string;
  projectDir: string;
}

const PACKAGE_INFO: Record<Framework, { packageName: string; installCommand: string }> = {
  react: { packageName: 'reicon-react', installCommand: 'npm install reicon-react' },
  'react-native': { packageName: 'reicon-react-native', installCommand: 'npm install reicon-react-native react-native-svg' },
  vue: { packageName: 'reicon-vue', installCommand: 'npm install reicon-vue' },
  nuxt: { packageName: 'reicon-nuxt', installCommand: 'npm install reicon-nuxt reicon-vue' },
  svelte: { packageName: 'reicon-svelte', installCommand: 'npm install reicon-svelte' },
  angular: { packageName: 'reicon-angular', installCommand: 'npm install reicon-angular' },
  astro: { packageName: 'reicon-astro', installCommand: 'npm install reicon-astro' },
  hono: { packageName: 'reicon-hono', installCommand: 'npm install reicon-hono' },
  solid: { packageName: 'reicon-solid', installCommand: 'npm install reicon-solid' },
  preact: { packageName: 'reicon-preact', installCommand: 'npm install reicon-preact' },
  qwik: { packageName: 'reicon-qwik', installCommand: 'npm install reicon-qwik' },
  sprite: { packageName: 'reicon-sprite', installCommand: 'npm install reicon-sprite' },
  vanilla: { packageName: 'reicon', installCommand: 'npm install reicon' },
  html: { packageName: 'reicon', installCommand: '<script src="https://unpkg.com/reicon/cdn/reicon.js"></script>' },
  svg: { packageName: 'raw-svg', installCommand: 'No install needed (inline SVG)' },
  flutter: { packageName: 'reicon_flutter', installCommand: 'flutter pub add reicon_flutter' },
  compose: { packageName: 'reicon-compose', installCommand: 'implementation("dev.reicon:reicon-compose:main-SNAPSHOT")' },
  swift: { packageName: 'reicon-swift', installCommand: '.package(url: "https://github.com/dqev/reicon-swift.git", from: "1.0.0")' },
  laravel: { packageName: 'reicon/reicon-laravel', installCommand: 'composer require reicon/reicon-laravel' },
  rails: { packageName: 'reicon-rails', installCommand: 'gem "reicon-rails"' },
  blazor: { packageName: 'Reicon.Blazor', installCommand: 'dotnet add package Reicon.Blazor' },
};

export function getPackageInfo(framework: Framework) {
  return PACKAGE_INFO[framework];
}

function safeRead(filePath: string): string | null {
  try {
    return readFileSync(filePath, 'utf-8');
  } catch {
    return null;
  }
}

function buildResult(
  projectDir: string,
  framework: Framework,
  installed: boolean,
  confidence: 'high' | 'medium' | 'low',
  evidence: string,
): FrameworkDetection {
  const info = PACKAGE_INFO[framework];
  return {
    framework,
    packageName: info.packageName,
    installCommand: info.installCommand,
    installed,
    confidence,
    evidence,
    projectDir,
  };
}

export function detectFramework(dir?: string): FrameworkDetection {
  const projectDir = resolve(dir || process.cwd());

  // 1. Check package.json (JS / TS ecosystem)
  const pkgRaw = safeRead(join(projectDir, 'package.json'));
  if (pkgRaw) {
    try {
      const pkg = JSON.parse(pkgRaw) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
        peerDependencies?: Record<string, string>;
      };
      const deps: Record<string, string> = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
        ...pkg.peerDependencies,
      };
      const has = (name: string) => Boolean(deps[name]);

      // Order matters: meta-frameworks & specialized libraries before base libraries
      if (has('nuxt')) return buildResult(projectDir, 'nuxt', has('reicon-nuxt'), 'high', 'nuxt in package.json');
      if (has('react-native') || has('expo')) {
        return buildResult(projectDir, 'react-native', has('reicon-react-native'), 'high', has('expo') ? 'expo in package.json' : 'react-native in package.json');
      }
      if (has('astro')) return buildResult(projectDir, 'astro', has('reicon-astro'), 'high', 'astro in package.json');
      if (has('@builder.io/qwik')) return buildResult(projectDir, 'qwik', has('reicon-qwik'), 'high', '@builder.io/qwik in package.json');
      if (has('@angular/core')) return buildResult(projectDir, 'angular', has('reicon-angular'), 'high', '@angular/core in package.json');
      if (has('svelte') || has('@sveltejs/kit')) {
        return buildResult(projectDir, 'svelte', has('reicon-svelte'), 'high', has('@sveltejs/kit') ? '@sveltejs/kit in package.json' : 'svelte in package.json');
      }
      if (has('solid-js')) return buildResult(projectDir, 'solid', has('reicon-solid'), 'high', 'solid-js in package.json');
      if (has('preact') && !has('next') && !has('react-dom')) {
        return buildResult(projectDir, 'preact', has('reicon-preact'), 'high', 'preact in package.json');
      }
      if (has('vue')) return buildResult(projectDir, 'vue', has('reicon-vue'), 'high', 'vue in package.json');
      if (has('hono') && !has('react-dom') && !has('react')) {
        return buildResult(projectDir, 'hono', has('reicon-hono'), 'high', 'hono in package.json');
      }
      if (has('react') || has('next') || has('react-dom')) {
        return buildResult(projectDir, 'react', has('reicon-react'), 'high', has('next') ? 'next in package.json' : 'react in package.json');
      }
      if (has('reicon-sprite')) return buildResult(projectDir, 'sprite', true, 'high', 'reicon-sprite in package.json');
      if (has('reicon')) return buildResult(projectDir, 'vanilla', true, 'high', 'reicon in package.json');
    } catch {
      // Invalid JSON — fall through to other ecosystem markers
    }
  }

  // 2. Laravel (PHP / Composer)
  const composerRaw = safeRead(join(projectDir, 'composer.json'));
  if (composerRaw && composerRaw.includes('laravel/framework')) {
    return buildResult(projectDir, 'laravel', composerRaw.includes('reicon/reicon-laravel'), 'high', 'laravel/framework in composer.json');
  }

  // 3. Ruby on Rails
  const gemfileRaw = safeRead(join(projectDir, 'Gemfile'));
  if (gemfileRaw && /\brails\b/.test(gemfileRaw)) {
    return buildResult(projectDir, 'rails', /reicon-rails/.test(gemfileRaw), 'high', 'rails in Gemfile');
  }

  // 4. Blazor (.NET)
  try {
    const entries = readdirSync(projectDir);
    const csproj = entries.find((f) => f.endsWith('.csproj'));
    if (csproj) {
      const content = safeRead(join(projectDir, csproj)) || '';
      if (content.includes('Blazor') || content.includes('Microsoft.AspNetCore.Components') || content.includes('Microsoft.NET.Sdk.Web')) {
        return buildResult(projectDir, 'blazor', content.includes('Reicon.Blazor'), 'high', `${csproj} in project root`);
      }
    }

    // 5. Flutter (Dart)
    const pubspecRaw = safeRead(join(projectDir, 'pubspec.yaml'));
    if (pubspecRaw && /\bflutter\s*:/.test(pubspecRaw)) {
      return buildResult(projectDir, 'flutter', /reicon_flutter/.test(pubspecRaw), 'high', 'flutter in pubspec.yaml');
    }

    // 6. Swift / SwiftUI
    const swiftPkg = safeRead(join(projectDir, 'Package.swift'));
    if (swiftPkg) {
      return buildResult(projectDir, 'swift', /reicon-swift/i.test(swiftPkg), 'high', 'Package.swift in project root');
    }
    if (entries.some((f) => f.endsWith('.xcodeproj') || f.endsWith('.xcworkspace'))) {
      return buildResult(projectDir, 'swift', false, 'medium', 'Xcode project in project root');
    }

    // 7. Jetpack Compose (Android / Kotlin)
    const gradleRaw =
      safeRead(join(projectDir, 'build.gradle.kts')) ||
      safeRead(join(projectDir, 'build.gradle')) ||
      safeRead(join(projectDir, 'app', 'build.gradle.kts')) ||
      safeRead(join(projectDir, 'app', 'build.gradle'));
    if (gradleRaw && /compose/i.test(gradleRaw)) {
      return buildResult(projectDir, 'compose', /reicon-compose/.test(gradleRaw), 'high', 'compose in Gradle config');
    }
  } catch {
    // Directory unreadable — fall through
  }

  // 8. Static HTML fallback
  if (!pkgRaw && existsSync(join(projectDir, 'index.html'))) {
    const htmlRaw = safeRead(join(projectDir, 'index.html')) || '';
    return buildResult(projectDir, 'html', /reicon\/cdn\/reicon\.js/.test(htmlRaw), 'medium', 'index.html without package.json');
  }

  // 9. Generic JS or unknown project
  return buildResult(
    projectDir,
    'vanilla',
    false,
    'low',
    pkgRaw ? 'package.json found without a recognized UI framework' : 'No framework config detected (defaulted to vanilla)',
  );
}
