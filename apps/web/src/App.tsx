import { BrowserRouter, Routes, Route, useLocation, useNavigationType, Navigate } from 'react-router-dom';
import { useEffect, Suspense } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import SmoothScroll from './components/layout/SmoothScroll';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import PromoBanner from './components/layout/PromoBanner';
import { SponsorCheckoutProvider } from './components/layout/SponsorCheckout';
import ErrorBoundary from './components/ui/ErrorBoundary';
import { ThemeProvider } from './components/layout/ThemeContext';
import { lazyWithRetry } from './lib/lazyWithRetry';
import HomePage from './pages/home/Home';

const IconsPage = lazyWithRetry(() => import('./pages/icons/IconsPage'));
const IconDetail = lazyWithRetry(() => import('./pages/icon/IconDetail'));
const BrandDetail = lazyWithRetry(() => import('./pages/custom-icon/BrandDetail'));
const FlagDetail = lazyWithRetry(() => import('./pages/custom-icon/FlagDetail'));
const GlassDetail = lazyWithRetry(() => import('./pages/custom-icon/GlassDetail'));
const FileDetail = lazyWithRetry(() => import('./pages/custom-icon/FileDetail'));

const DocsPage = lazyWithRetry(() => import('./pages/docs/DocsPage'));
const PackagesPage = lazyWithRetry(() => import('./pages/packages/PackagesPage'));
const BlogPage = lazyWithRetry(() => import('./pages/blog/BlogPage'));
const BlogPostPage = lazyWithRetry(() => import('./pages/blog/BlogPostPage'));
const FaqPage = lazyWithRetry(() => import('./pages/faq/FaqPage'));
const SponsorPage = lazyWithRetry(() => import('./pages/sponsor/SponsorPage'));
const NoticePage = lazyWithRetry(() => import('./pages/notice/NoticePage'));
const NotFound = lazyWithRetry(() => import('./pages/not-found/NotFound'));
const Terms = lazyWithRetry(() => import('./pages/terms/Terms'));
const Privacy = lazyWithRetry(() => import('./pages/privacy/Privacy'));
const LicensePage = lazyWithRetry(() => import('./pages/license/LicensePage'));
const BrandPage = lazyWithRetry(() => import('./pages/brand/BrandPage'));

function ScrollToTop() {
  const { pathname, state } = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    const restoreScroll = Boolean((state as { restoreScroll?: boolean } | null)?.restoreScroll);
    if (navType !== 'POP' && !restoreScroll) {
      window.scrollTo(0, 0);
    }
  }, [pathname, navType, state]);

  return null;
}

const VALID_ROUTES = [
  '/', '/icons', '/packages', '/blog', '/faq', '/sponsor', '/notice', '/terms', '/privacy', '/license', '/brand',
  '/flags', '/brands', '/glass', '/file-icons'
];

function isKnownRoute(pathname: string) {
  if (VALID_ROUTES.includes(pathname)) return true;
  if (pathname === '/support' || pathname === '/donate') return true;
  if (
    pathname.startsWith('/icon/') ||
    pathname.startsWith('/brands/') ||
    pathname.startsWith('/flags/') ||
    pathname.startsWith('/glass/') ||
    pathname.startsWith('/file-icons/') ||
    pathname.startsWith('/docs') ||
    pathname.startsWith('/blog')
  ) {
    return true;
  }
  return false;
}

function Layout() {
  const { pathname } = useLocation();
  const is404 = !isKnownRoute(pathname);
  const hideFooter =
    is404 ||
    pathname === '/icons' ||
    pathname === '/flags' ||
    pathname === '/brands' ||
    pathname === '/glass' ||
    pathname === '/file-icons' ||
    pathname.startsWith('/docs') ||
    pathname === '/faq';

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">
      <Header />
      <ErrorBoundary>
        <Suspense fallback={<div className="flex-1" />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/icons" element={<IconsPage />} />
            <Route path="/flags" element={<IconsPage />} />
            <Route path="/brands" element={<IconsPage />} />
            <Route path="/glass" element={<IconsPage />} />
            <Route path="/file-icons" element={<IconsPage />} />
            <Route path="/icon/:name" element={<IconDetail />} />
            <Route path="/brands/:name" element={<BrandDetail />} />
            <Route path="/flags/:name" element={<FlagDetail />} />
            <Route path="/glass/:name" element={<GlassDetail />} />
            <Route path="/file-icons/:name" element={<FileDetail />} />

            <Route path="/docs" element={<DocsPage />} />
            <Route path="/docs/:framework" element={<DocsPage />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/sponsor" element={<SponsorPage />} />
            <Route path="/notice" element={<NoticePage />} />
            <Route path="/support" element={<Navigate to="/sponsor" replace />} />
            <Route path="/donate" element={<Navigate to="/sponsor" replace />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/license" element={<LicensePage />} />
            <Route path="/brand" element={<BrandPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          {!hideFooter && <Footer />}
        </Suspense>
      </ErrorBoundary>
      <PromoBanner />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <SponsorCheckoutProvider>
          <SmoothScroll>
            <ScrollToTop />
            <Layout />
            <SpeedInsights />
          </SmoothScroll>
        </SponsorCheckoutProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
