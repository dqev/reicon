import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useProModal } from '@/components/ui/ProModalContext';
import Hero from './Hero';
import Weights from './Weights';
import HowItWorks from './HowItWorks';
import Testimonials from './Testimonials';
import FAQ from './FAQ';

const HOME_PRO_MODAL_DELAY_MS = 8000;
const HOME_PRO_MODAL_SESSION_KEY = 'reicon_home_pro_modal_shown';

export default function HomePage() {
  const { isOpen, openProModal } = useProModal();

  // Scroll-reveal for sections
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('revealed'); io.unobserve(e.target); } }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Show Pro modal once per session on the main screen after a delay
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(HOME_PRO_MODAL_SESSION_KEY)) return;
    } catch {
      // Ignore storage access errors in restricted environments
    }

    if (isOpen) {
      try {
        window.sessionStorage.setItem(HOME_PRO_MODAL_SESSION_KEY, '1');
      } catch {
        // Ignore storage access errors
      }
      return;
    }

    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(HOME_PRO_MODAL_SESSION_KEY, '1');
      } catch {
        // Ignore storage access errors
      }
      openProModal({ source: 'home-delayed' });
    }, HOME_PRO_MODAL_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [isOpen, openProModal]);

  return (
    <main className="flex-1">
      <Helmet>
        <title>Reicon - Open-Source Icon Library for Designers &amp; Developers</title>
        <meta name="description" content="Open-Source Icon Library for Designers &amp; Developers" />
        <link rel="canonical" href="https://reicon.dev/" />
        <meta name="keywords" content="free icon library, open source icons, SVG icons, React icons, Angular icons, Vue icons, Nuxt icons, Rails icons, Blazor icons, Figma icons, reicon" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://reicon.dev/" />
        <meta property="og:site_name" content="Reicon" />
        <meta property="og:title" content="Reicon - Open-Source Icon Library for Designers &amp; Developers" />
        <meta property="og:description" content="Open-Source Icon Library for Designers &amp; Developers" />
        <meta property="og:image" content="https://reicon.dev/og/og-image.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@reicon_dev" />
        <meta name="twitter:title" content="Reicon - Open-Source Icon Library for Designers &amp; Developers" />
        <meta name="twitter:description" content="Open-Source Icon Library for Designers &amp; Developers" />
        <meta name="twitter:image" content="https://reicon.dev/og/og-image.png" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <meta name="ai-content-declaration" content="human-curated" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Dataset",
          "name": "Reicon Icon Library",
          "description": "A free, open-source SVG icon library with 2,700+ pixel-perfect icons in two weights (Outline and Filled).",
          "url": "https://reicon.dev",
          "license": "https://opensource.org/licenses/MIT",
          "creator": { "@type": "Person", "name": "Dev Chauhan", "url": "https://devc.in" },
          "keywords": ["SVG icons", "React icons", "Angular icons", "React Native icons", "Vue icons", "Nuxt icons", "Svelte icons", "Hono icons", "SolidJS icons", "Preact icons", "Qwik icons", "SVG sprite", "Laravel icons", "Rails icons", "Blazor icons", "SwiftUI icons", "Figma icons", "codemod", "open source", "MIT"],
          "isAccessibleForFree": true,
          "distribution": [
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon", "name": "reicon (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-react", "name": "reicon-react (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-angular", "name": "reicon-angular (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-react-native", "name": "reicon-react-native (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-vue", "name": "reicon-vue (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-nuxt", "name": "reicon-nuxt (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-svelte", "name": "reicon-svelte (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-hono", "name": "reicon-hono (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-solid", "name": "reicon-solid (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-preact", "name": "reicon-preact (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-qwik", "name": "reicon-qwik (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-sprite", "name": "reicon-sprite (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.npmjs.com/package/reicon-codemod", "name": "reicon-codemod (npm)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://packagist.org/packages/reicon/reicon-laravel", "name": "reicon/reicon-laravel (Composer)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://rubygems.org/gems/reicon-rails", "name": "reicon-rails (RubyGems)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://www.nuget.org/packages/Reicon.Blazor", "name": "Reicon.Blazor (NuGet)" },
            { "@type": "DataDownload", "encodingFormat": "application/zip", "contentUrl": "https://github.com/dqev/reicon-swift", "name": "reicon-swift (SwiftPM)" },
          ],
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HowTo",
          "name": "How to install and use Reicon icons",
          "description": "Install Reicon icons in a React, Angular, React Native, Vue, Nuxt, Svelte, Astro, Hono, SolidJS, Preact, Qwik, SVG Sprite, Laravel Blade, Ruby on Rails, Blazor, Swift/SwiftUI, or vanilla HTML project, or migrate with reicon-codemod.",
          "totalTime": "PT2M",
          "step": [
            { "@type": "HowToStep", "name": "Install the package", "text": "Run 'npm install reicon-react' for React, 'npm install reicon-angular' for Angular 20+, 'npm install reicon-react-native' for React Native, 'npm install reicon-vue' for Vue 3, 'npm install reicon-nuxt reicon-vue' for Nuxt 3/4, 'npm install reicon-svelte' for Svelte, 'npm install reicon-hono' for Hono, 'npm install reicon-solid' for SolidJS, 'npm install reicon-preact' for Preact, 'npm install reicon-qwik' for Qwik, 'npm install reicon-sprite' for SVG Sprite, 'composer require reicon/reicon-laravel' for Laravel Blade, add 'gem \"reicon-rails\"' for Ruby on Rails, run 'dotnet add package Reicon.Blazor' for Blazor, or migrate React imports with 'npx reicon-codemod ./src --write'.", "url": "https://reicon.dev/docs" },
            { "@type": "HowToStep", "name": "Import the icon", "text": "Import by name: import { Home } from 'reicon-react';", "url": "https://reicon.dev/docs" },
            { "@type": "HowToStep", "name": "Render with props", "text": "Render: <Home size={24} weight=\"Outline\" color=\"currentColor\" />", "url": "https://reicon.dev/docs" },
          ],
        })}</script>
      </Helmet>

      <Hero />

      <HowItWorks />

      <Weights />

      <Testimonials />

      <FAQ />

      <div className="h-5 md:h-12" />
    </main>
  );
}
