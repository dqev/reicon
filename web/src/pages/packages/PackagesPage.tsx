import { Helmet } from 'react-helmet-async';
import { PAGE_META } from '@/data/page-meta';
import PackageCard from './PackageCard';
import SvgCard from './SvgCard';
import ToolCard from './ToolCard';
import { PACKAGES, TOOLS } from './data';

export default function PackagesPage() {
  return (
    <div className="flex-1 flex flex-col">
      <Helmet>
        <title>{PAGE_META['/packages'].title}</title>
        <meta name="description" content={PAGE_META['/packages'].description} />
        <link rel="canonical" href={PAGE_META['/packages'].url} />
        <meta name="keywords" content="reicon packages, reicon-react, reicon-hono, reicon-solid, reicon-preact, reicon-flutter, reicon-compose, reicon-vue, reicon-svelte, SVG download, React icon library, Vue icons, Svelte icons" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={PAGE_META['/packages'].url} />
        <meta property="og:site_name" content="Reicon" />
        <meta property="og:title" content={PAGE_META['/packages'].title} />
        <meta property="og:description" content={PAGE_META['/packages'].description} />
        <meta property="og:image" content={PAGE_META['/packages'].ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@reicon_dev" />
        <meta name="twitter:title" content={PAGE_META['/packages'].title} />
        <meta name="twitter:description" content={PAGE_META['/packages'].description} />
        <meta name="twitter:image" content={PAGE_META['/packages'].ogImage} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': 'Reicon', 'item': 'https://reicon.dev' },
            { '@type': 'ListItem', 'position': 2, 'name': 'Packages', 'item': 'https://reicon.dev/packages' },
          ],
        })}</script>
      </Helmet>

      <main className="max-w-[1160px] mx-auto w-full flex flex-col flex-1 px-4 sm:px-6 md:px-10 py-10 md:py-14">
        <header className="mb-10 sm:mb-12">
          <h1 className="font-display text-[32px] sm:text-[44px] leading-[1.05] tracking-[-0.03em] text-[#fefefe] mb-3">
            Packages
          </h1>
          <p className="text-[15px] sm:text-[16px] leading-[1.65] text-[#8f8f8f] max-w-[560px] m-0">
            Official icon libraries, developer plugins, MCP server, and raw SVG downloads.
          </p>
        </header>

        <div className="flex flex-col gap-12 sm:gap-14">
          <section>
            <h2 className="font-display font-normal text-[19px] sm:text-[21px] text-[#fefefe] tracking-[-0.02em] mb-5 m-0">
              Libraries &amp; Frameworks
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
              {PACKAGES.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display font-normal text-[19px] sm:text-[21px] text-[#fefefe] tracking-[-0.02em] mb-5 m-0">
              Tools &amp; Assets
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
              {TOOLS.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
              <SvgCard />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
