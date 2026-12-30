const CDN_ORIGIN = 'https://cdn.reicon.dev';
const UNPKG_CDN_BASE = 'https://unpkg.com/reicon@latest/cdn';

const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://unpkg.com https://cooperfont.vercel.app https://us.i.posthog.com https://us-assets.i.posthog.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cooperfont.vercel.app; img-src 'self' data: blob: https:; font-src 'self' data: https://fonts.gstatic.com https://cooperfont.vercel.app; connect-src 'self' https://api.github.com https://cdn.reicon.dev https://us.i.posthog.com https://us-assets.i.posthog.com https://api.dodopayments.com https://test.dodopayments.com https://api.npmjs.org https://registry.npmjs.org https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://www.googletagmanager.com https://*.googletagmanager.com https://www.google.com https://*.google.com https://*.g.doubleclick.net; frame-src 'self' https://www.googletagmanager.com https://checkout.dodopayments.com; object-src 'none'; base-uri 'self';",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';
const MARKDOWN_EXCLUDED_RE = /^\/(?:llms|robots|sitemap|assets|font|og|favicon)/;
const STATIC_EXT_RE = /\.(?:png|jpg|jpeg|gif|webp|ico|woff|woff2|svg|ttf|otf|eot|css|js)$/i;
const SVG_DIR_RE = /^\/svg\/.*\.svg$/i;
const SITEMAP_RE = /^\/sitemap.*\.xml$/i;
const ANDROID_CHROME_RE = /^\/android-chrome-([^/]+)\.png$/;
const CACHED_TOP_LEVEL_ROUTES = new Set([
  '/icons',
  '/flags',
  '/brands',
  '/glass',
  '/usage',
  '/packages',
  '/docs',
  '/faq',
]);
const FORWARDED_PROXY_HEADERS = [
  'accept',
  'accept-encoding',
  'if-none-match',
  'if-modified-since',
  'range',
  'user-agent',
] as const;

function withHeaders(
  response: Response,
  pathname: string,
  options: { isMarkdownCandidate?: boolean; isCdnProxy?: boolean } = {}
): Response {
  const headers = new Headers(response.headers);

  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }

  const cacheable = response.ok || response.status === 304;

  if (options.isCdnProxy) {
    headers.set('Access-Control-Allow-Origin', '*');
    if (cacheable && response.status !== 204) {
      headers.set('Cache-Control', IMMUTABLE_CACHE);
      headers.set('CDN-Cache-Control', IMMUTABLE_CACHE);
    }
  } else if (cacheable) {
    if (STATIC_EXT_RE.test(pathname)) {
      headers.set('Cache-Control', IMMUTABLE_CACHE);
      headers.set('CDN-Cache-Control', IMMUTABLE_CACHE);
    }

    if (SVG_DIR_RE.test(pathname)) {
      headers.set('Cache-Control', IMMUTABLE_CACHE);
      headers.set('CDN-Cache-Control', IMMUTABLE_CACHE);
      headers.set('Content-Type', 'image/svg+xml');
      headers.set('Access-Control-Allow-Origin', '*');
    } else if (pathname.startsWith('/icon/')) {
      headers.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      headers.set('CDN-Cache-Control', 'public, max-age=604800, stale-while-revalidate=2592000');
      headers.set('X-Robots-Tag', 'index, follow');
    } else if (CACHED_TOP_LEVEL_ROUTES.has(pathname)) {
      headers.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
      headers.set('CDN-Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    } else if (SITEMAP_RE.test(pathname)) {
      headers.set('Content-Type', 'application/xml');
      headers.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=43200');
    } else if (pathname === '/robots.txt') {
      headers.set('Content-Type', 'text/plain');
      headers.set('Cache-Control', 'public, max-age=86400');
    }
  }

  if (options.isMarkdownCandidate) {
    const existingVary = headers.get('Vary');
    if (!existingVary) {
      headers.set('Vary', 'Accept');
    } else if (!existingVary.split(',').some((v) => v.trim().toLowerCase() === 'accept')) {
      headers.append('Vary', 'Accept');
    }
  }

  const body =
    response.status === 204 || response.status === 205 || response.status === 304
      ? null
      : response.body;

  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function handleCdnRedirect(url: URL): Response {
  const suffix = url.pathname === '/cdn/reicon.js'
    ? '/reicon.js'
    : url.pathname.slice('/cdn'.length);

  const target = new URL(`${UNPKG_CDN_BASE}${suffix}${url.search}`);
  if (target.origin !== 'https://unpkg.com' || !target.pathname.startsWith('/reicon@latest/cdn/')) {
    return new Response('Bad Request', { status: 400 });
  }

  return Response.redirect(target.toString(), 307);
}

async function handleCdnProxy(request: Request, url: URL): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return withHeaders(
      new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
          'Access-Control-Allow-Headers': '*',
          'Access-Control-Max-Age': '86400',
        },
      }),
      url.pathname,
      { isCdnProxy: true }
    );
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return withHeaders(
      new Response('Method Not Allowed', {
        status: 405,
        headers: { Allow: 'GET, HEAD, OPTIONS' },
      }),
      url.pathname,
      { isCdnProxy: true }
    );
  }

  const proxiedPath = url.pathname.slice('/cdn-proxy'.length) || '/';
  const upstreamUrl = new URL(`${proxiedPath}${url.search}`, CDN_ORIGIN);

  if (upstreamUrl.origin !== CDN_ORIGIN) {
    return withHeaders(
      new Response('Bad Request', { status: 400 }),
      url.pathname,
      { isCdnProxy: true }
    );
  }

  const upstreamHeaders = new Headers();
  for (const name of FORWARDED_PROXY_HEADERS) {
    const value = request.headers.get(name);
    if (value !== null) {
      upstreamHeaders.set(name, value);
    }
  }

  try {
    const upstream = await fetch(upstreamUrl.toString(), {
      method: request.method,
      headers: upstreamHeaders,
      cf: {
        cacheEverything: true,
        cacheTtlByStatus: { '200-299': 31536000, '404': 60, '500-599': 0 },
      },
    });
    return withHeaders(upstream, url.pathname, { isCdnProxy: true });
  } catch (err) {
    console.error(
      JSON.stringify({
        event: 'cdn_proxy_error',
        path: url.pathname,
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return withHeaders(
      Response.json({ error: 'Upstream CDN request failed' }, { status: 502 }),
      url.pathname,
      { isCdnProxy: true }
    );
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    // 1. Temporary redirects for /cdn/* -> unpkg
    if (pathname === '/cdn/reicon.js' || pathname.startsWith('/cdn/')) {
      return handleCdnRedirect(url);
    }

    // 2. Reverse proxy for /cdn-proxy/* -> https://cdn.reicon.dev/*
    if (pathname.startsWith('/cdn-proxy/')) {
      return handleCdnProxy(request, url);
    }

    // 3. Content negotiation: Accept: text/markdown -> /llms.txt
    const isMarkdownCandidate = !MARKDOWN_EXCLUDED_RE.test(pathname);
    if (isMarkdownCandidate && /text\/markdown/i.test(request.headers.get('Accept') ?? '')) {
      const llmsUrl = new URL('/llms.txt', url.origin);
      const llmsReq = new Request(llmsUrl.toString(), {
        method: request.method,
        headers: request.headers,
      });
      const response = await env.ASSETS.fetch(llmsReq);
      return withHeaders(response, '/llms.txt', { isMarkdownCandidate: true });
    }

    // 4. Static path rewrites
    const androidChromeMatch = pathname.match(ANDROID_CHROME_RE);
    if (androidChromeMatch) {
      const rewrittenUrl = new URL(`/favicon/android-chrome-${androidChromeMatch[1]}.png${url.search}`, url.origin);
      const response = await env.ASSETS.fetch(new Request(rewrittenUrl.toString(), request));
      return withHeaders(response, rewrittenUrl.pathname, { isMarkdownCandidate });
    }

    if (pathname === '/site.webmanifest') {
      const rewrittenUrl = new URL(`/favicon/site.webmanifest${url.search}`, url.origin);
      const response = await env.ASSETS.fetch(new Request(rewrittenUrl.toString(), request));
      return withHeaders(response, rewrittenUrl.pathname, { isMarkdownCandidate });
    }

    // 5. Serve static asset or SPA fallback via ASSETS binding
    const response = await env.ASSETS.fetch(request);
    return withHeaders(response, pathname, { isMarkdownCandidate });
  },
} satisfies ExportedHandler<Env>;
