import { useState, type ReactNode } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { BLOG_POSTS, getBlogPostBySlug, type BlogPostFaq } from '@/data/blog-posts';
import BlogCard from './BlogCard';
import BestIconLibrary2027Post from './posts/BestIconLibrary2027Post';
import McpIconsPost from './posts/McpIconsPost';

interface PostRendererProps {
  copiedKey: string | null;
  onCopy: (text: string, key: string) => void;
  faq?: BlogPostFaq[];
}

const POST_COMPONENTS: Record<string, (props: PostRendererProps) => ReactNode> = {
  'best-ui-icon-library-2027-react-frameworks': (props) => <BestIconLibrary2027Post {...props} />,
  'how-to-find-best-icons-with-reicon-mcp': (props) => <McpIconsPost {...props} />,
};

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getBlogPostBySlug(slug) : undefined;
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  const renderBody = POST_COMPONENTS[post.slug];
  const morePosts = BLOG_POSTS.filter((p) => p.slug !== post.slug);

  return (
    <div className="flex-1 flex flex-col">
      <Helmet>
        <title>{`${post.title} - Reicon`}</title>
        <meta name="description" content={post.description} />
        <link rel="canonical" href={post.canonical} />
        <meta name="keywords" content={post.keywords.join(', ')} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={post.canonical} />
        <meta property="og:site_name" content="Reicon" />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.description} />
        <meta property="og:image" content={post.ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="article:published_time" content={post.publishedAt} />
        <meta property="article:author" content={post.author.name} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@reicon_dev" />
        <meta name="twitter:creator" content={post.author.handle || '@reicon_dev'} />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.description} />
        <meta name="twitter:image" content={post.ogImage} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': post.canonical,
          },
          headline: post.title,
          description: post.description,
          image: [post.ogImage],
          datePublished: post.publishedAt,
          dateModified: post.publishedAt,
          keywords: post.keywords.join(', '),
          inLanguage: 'en-US',
          author: {
            '@type': 'Person',
            name: post.author.name,
            url: post.author.url,
            jobTitle: post.author.role,
          },
          publisher: {
            '@type': 'Organization',
            name: 'Reicon',
            url: 'https://reicon.dev',
            logo: {
              '@type': 'ImageObject',
              url: 'https://reicon.dev/favicon/apple-touch-icon.png',
            },
          },
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Reicon', item: 'https://reicon.dev' },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://reicon.dev/blog' },
            { '@type': 'ListItem', position: 3, name: post.title, item: post.canonical },
          ],
        })}</script>
        {post.faq && post.faq.length > 0 && (
          <script type="application/ld+json">{JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: post.faq.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
              },
            })),
          })}</script>
        )}
      </Helmet>

      <main className="max-w-[1160px] mx-auto w-full flex flex-1 flex-col px-4 sm:px-6 md:px-10 pt-10 md:pt-14 pb-20 overflow-x-hidden">
        <article className="max-w-[740px] w-full">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-[13px] text-white/45 hover:text-[#ededed] transition-colors mb-8"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Blog</span>
          </Link>

          <h1 className="font-display text-[30px] sm:text-[42px] leading-[1.08] tracking-[-0.03em] text-[#fefefe] mb-4">
            {post.title}
          </h1>

          <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[#9e9e9e] m-0">
            {post.headline}
          </p>

          <div className="mt-8 flex items-center gap-3 border-y border-white/[0.08] py-3.5">
            <img
              src={post.author.avatar}
              alt={post.author.name}
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-full bg-[#262626] object-cover ring-1 ring-white/10"
            />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[13px] text-[#ededed]">{post.author.name}</span>
              <span className="h-3 w-px bg-white/[0.12]" aria-hidden="true" />
              <span className="font-mono text-[11.5px] text-white/45">{post.author.role}</span>
              <span className="h-3 w-px bg-white/[0.12]" aria-hidden="true" />
              <time dateTime={post.publishedAt} className="font-mono text-[11.5px] text-white/45">
                {post.dateFormatted}
              </time>
              <span className="h-3 w-px bg-white/[0.12]" aria-hidden="true" />
              <span className="font-mono text-[11.5px] text-white/45">{post.readingTime}</span>
            </div>
          </div>

          <div className="mt-10 space-y-9 text-[15px] sm:text-[16px] leading-[1.8] text-[#b5b5b5]">
            {renderBody ? renderBody({ copiedKey, onCopy: handleCopy, faq: post.faq }) : null}
          </div>

          <footer className="mt-14 pt-8 border-t border-white/[0.08]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={post.author.avatar}
                  alt={post.author.name}
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-full bg-[#262626] object-cover ring-1 ring-white/10"
                />
                <div>
                  <div className="text-[13px] font-medium text-[#ededed]">{post.author.name}</div>
                  <div className="text-[11.5px] font-mono text-white/45">{post.author.role}</div>
                </div>
              </div>

              <a
                href="https://github.com/dqev/reicon"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] text-white/50 hover:text-[#ededed] transition-colors"
              >
                GitHub &rarr;
              </a>
            </div>
          </footer>
        </article>

        {morePosts.length > 0 && (
          <section aria-label="More from the blog" className="mt-16 pt-12 border-t border-white/[0.08]">
            <h2 className="font-display font-normal text-[19px] sm:text-[21px] text-[#fefefe] tracking-[-0.02em] mb-5">
              More from the blog
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {morePosts.map((other) => (
                <BlogCard key={other.slug} post={other} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
