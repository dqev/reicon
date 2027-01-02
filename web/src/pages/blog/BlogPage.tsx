import { Helmet } from 'react-helmet-async';
import { BLOG_POSTS } from '@/data/blog-posts';
import BlogCard from './BlogCard';

export default function BlogPage() {
  const [featuredPost, ...otherPosts] = BLOG_POSTS;

  return (
    <div className="flex-1 flex flex-col">
      <Helmet>
        <title>Blog - Reicon</title>
        <meta
          name="description"
          content="Guides on UI icon libraries, framework integrations, AI coding agents, and design engineering from Reicon."
        />
        <link rel="canonical" href="https://reicon.dev/blog" />
        <meta
          name="keywords"
          content="reicon blog, best ui icon library 2027, react icon library, reicon mcp, cursor icons, claude code icons, open source svg icons"
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://reicon.dev/blog" />
        <meta property="og:site_name" content="Reicon" />
        <meta property="og:title" content="Blog - Reicon" />
        <meta
          property="og:description"
          content="Guides on UI icon libraries, framework integrations, AI coding agents, and design engineering from Reicon."
        />
        <meta property="og:image" content="https://reicon.dev/og/blog.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@reicon_dev" />
        <meta name="twitter:title" content="Blog - Reicon" />
        <meta
          name="twitter:description"
          content="Guides on UI icon libraries, framework integrations, AI coding agents, and design engineering from Reicon."
        />
        <meta name="twitter:image" content="https://reicon.dev/og/blog.png" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'Reicon Blog',
          url: 'https://reicon.dev/blog',
          description: 'Guides on UI icon libraries, framework integrations, AI coding agents, and design engineering from Reicon.',
          publisher: {
            '@type': 'Organization',
            name: 'Reicon',
            url: 'https://reicon.dev',
          },
          blogPost: BLOG_POSTS.map((post) => ({
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.description,
            url: post.canonical,
            datePublished: post.publishedAt,
            image: post.ogImage,
            author: {
              '@type': 'Person',
              name: post.author.name,
              url: post.author.url,
            },
          })),
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Reicon', item: 'https://reicon.dev' },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://reicon.dev/blog' },
          ],
        })}</script>
      </Helmet>

      <main className="max-w-[1160px] mx-auto w-full flex flex-col flex-1 px-4 sm:px-6 md:px-10 py-10 md:py-14">
        <header className="mb-10 sm:mb-12">
          <h1 className="font-display text-[32px] sm:text-[44px] leading-[1.05] tracking-[-0.03em] text-[#fefefe] mb-3">
            Blog
          </h1>
          <p className="text-[15px] sm:text-[16px] leading-[1.65] text-[#8f8f8f] max-w-[580px] m-0">
            Guides on UI icon libraries, framework releases, and AI coding agents from the creator of Reicon.
          </p>
        </header>

        <section aria-label="Articles" className="flex flex-col gap-5 sm:gap-6">
          {featuredPost && <BlogCard post={featuredPost} featured />}

          {otherPosts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {otherPosts.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
