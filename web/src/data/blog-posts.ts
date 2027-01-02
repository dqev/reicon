export interface BlogPostAuthor {
  name: string;
  role: string;
  avatar: string;
  handle?: string;
  url?: string;
}

export interface BlogPostFaq {
  question: string;
  answer: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  headline: string;
  description: string;
  publishedAt: string;
  dateFormatted: string;
  readingTime: string;
  author: BlogPostAuthor;
  ogImage: string;
  canonical: string;
  keywords: string[];
  faq?: BlogPostFaq[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'best-ui-icon-library-2027-react-frameworks',
    title: 'The Best UI Icon Library in 2027 for React and Modern Frameworks',
    headline:
      'Reicon now ships 24 official integrations across React, Nuxt, Qwik, SolidJS, Preact, Hono, SwiftUI, Laravel, Rails, and Blazor — 2,707 MIT-licensed icons with zero bloat.',
    description:
      'Looking for the best UI icon library in 2027 for React, Next.js, Vue, Nuxt, Svelte, Qwik, SolidJS, Hono, SwiftUI, Laravel, Rails, or Blazor? Explore all 24 official Reicon packages, migration codemods, and offline MCP search.',
    publishedAt: '2027-01-02',
    dateFormatted: 'Jan 2, 2027',
    readingTime: '7 min read',
    author: {
      name: 'Dev Chauhan',
      role: 'Founder and maintainer',
      avatar: '/dev.jpeg',
      handle: '@devchauhann3',
      url: 'https://devc.in',
    },
    ogImage: 'https://reicon.dev/og/blog.png',
    canonical: 'https://reicon.dev/blog/best-ui-icon-library-2027-react-frameworks',
    keywords: [
      'best ui icon library 2027',
      'best react icon library 2027',
      'open source icon library',
      'reicon',
      'reicon-react',
      'lucide alternative',
      'heroicons alternative',
      'vue icon library',
      'nuxt icon module',
      'svelte icons',
      'qwik icons',
      'solidjs icons',
      'preact icons',
      'hono icons',
      'swiftui icons',
      'laravel blade icons',
      'rails svg icons',
      'blazor icon library',
      'svg sprite generator',
      'icon codemod',
      'mcp icon server',
    ],
    faq: [
      {
        question: 'What makes Reicon a strong UI icon library choice in 2027?',
        answer:
          'Reicon ships 2,707 icons (5,334 Outline and Filled SVGs) on a consistent 24×24 grid with zero runtime dependencies, full TypeScript types, strict tree-shaking, MIT licensing, 24 official framework integrations, a migration codemod, and offline MCP search for coding agents.',
      },
      {
        question: 'Which new frameworks does Reicon now support?',
        answer:
          'Recent releases added reicon-nuxt (Nuxt 3 and 4), reicon-qwik, reicon-solid, reicon-preact, reicon-hono, reicon-sprite (SVG sprite sheets + subset CLI), reicon-swift (SwiftUI via SwiftPM), reicon/reicon-laravel (Blade via Composer), reicon-rails (RubyGems), Reicon.Blazor (.NET 8/9 via NuGet), and reicon-codemod.',
      },
      {
        question: 'Can I migrate from Lucide, Heroicons, or Feather to Reicon automatically?',
        answer:
          'Yes. Run npx reicon-codemod ./src to preview changes in dry-run mode, then add --write to rewrite lucide-react (295 icons), @heroicons/react 24/20 Outline & Solid (185 + 185 icons), and react-feather (206 icons) to reicon-react. Unmapped imports are left untouched.',
      },
      {
        question: 'Is Reicon free for commercial apps?',
        answer:
          'Yes. The core 2,707 icon set and all 24 official packages are free and open-source under the MIT license, suitable for both personal and commercial projects.',
      },
    ],
  },
  {
    slug: 'how-to-find-best-icons-with-reicon-mcp',
    title: 'How to Find the Best Icons with Reicon MCP in AI Agents',
    headline:
      'Stop dealing with made-up icon names in Cursor and Claude Code. How offline semantic search lets coding agents find the right icon on the first try.',
    description:
      'Learn how to search and find the right SVG icons using Reicon MCP. Offline semantic search eliminates hallucinated icon names in Cursor, Claude Code, and AI agents.',
    publishedAt: '2026-11-24',
    dateFormatted: 'Nov 24, 2026',
    readingTime: '5 min read',
    author: {
      name: 'Dev Chauhan',
      role: 'Founder and maintainer',
      avatar: '/dev.jpeg',
      handle: '@devchauhann3',
      url: 'https://devc.in',
    },
    ogImage: 'https://reicon.dev/og/blog/1.png',
    canonical: 'https://reicon.dev/blog/how-to-find-best-icons-with-reicon-mcp',
    keywords: [
      'reicon mcp',
      'cursor icon search',
      'claude code icons',
      'model context protocol icons',
      'ai agent icon search',
      'semantic icon search',
      'react icons ai',
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
