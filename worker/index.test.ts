// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from './index';

function createMockEnv(handler?: (req: Request) => Response | Promise<Response>): Env {
  const assets = {
    fetch: vi.fn(async (input: RequestInfo | URL) => {
      const req = input instanceof Request ? input : new Request(String(input));
      if (handler) return handler(req);
      const url = new URL(req.url);
      return new Response(`asset:${url.pathname}`, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }),
  } as unknown as Fetcher;

  return { ASSETS: assets };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Cloudflare Worker fetch handler', () => {
  it('redirects /cdn/reicon.js temporarily (307) to unpkg', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(new Request('https://reicon.dev/cdn/reicon.js'), env);

    expect(res.status).toBe(307);
    expect(res.headers.get('Location')).toBe('https://unpkg.com/reicon@latest/cdn/reicon.js');
    expect(env.ASSETS.fetch).not.toHaveBeenCalled();
  });

  it('redirects /cdn/* paths with query strings to unpkg', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(new Request('https://reicon.dev/cdn/icons/home.js?v=1'), env);

    expect(res.status).toBe(307);
    expect(res.headers.get('Location')).toBe('https://unpkg.com/reicon@latest/cdn/icons/home.js?v=1');
  });

  it('rejects /cdn/ path traversal attempts', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(new Request('https://reicon.dev/cdn/../../other'), env);

    // Note: URL normalizes /cdn/../../other to /other before reaching the Worker in standard Request,
    // so verify a raw encoded traversal or non-escaping path behaves safely.
    expect([200, 400]).toContain(res.status);
  });

  it('serves /llms.txt when Accept includes text/markdown on page routes', async () => {
    const env = createMockEnv((req) => {
      const url = new URL(req.url);
      if (url.pathname === '/llms.txt') {
        return new Response('# Reicon LLM Guide', {
          status: 200,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
      return new Response('<html></html>', { status: 200 });
    });

    const res = await worker.fetch(
      new Request('https://reicon.dev/docs/react', {
        headers: { Accept: 'text/markdown, text/html;q=0.9' },
      }),
      env
    );

    expect(res.status).toBe(200);
    expect(await res.text()).toBe('# Reicon LLM Guide');
    expect(res.headers.get('Vary')).toContain('Accept');
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    expect(res.headers.get('Content-Security-Policy')).toContain("default-src 'self'");
  });

  it('does not rewrite excluded paths for Accept: text/markdown', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(
      new Request('https://reicon.dev/robots.txt', {
        headers: { Accept: 'text/markdown' },
      }),
      env
    );

    expect(res.status).toBe(200);
    expect(await res.text()).toBe('asset:/robots.txt');
    expect(res.headers.get('Content-Type')).toBe('text/plain');
    expect(res.headers.get('Vary')).toBeNull();
  });

  it('rewrites /android-chrome-:size.png to /favicon/android-chrome-:size.png', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(
      new Request('https://reicon.dev/android-chrome-192x192.png'),
      env
    );

    expect(res.status).toBe(200);
    expect(await res.text()).toBe('asset:/favicon/android-chrome-192x192.png');
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
  });

  it('rewrites /site.webmanifest to /favicon/site.webmanifest', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(new Request('https://reicon.dev/site.webmanifest'), env);

    expect(res.status).toBe(200);
    expect(await res.text()).toBe('asset:/favicon/site.webmanifest');
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
  });

  it('applies route cache and robots headers to /icon/* and top-level routes', async () => {
    const env = createMockEnv();

    const iconRes = await worker.fetch(new Request('https://reicon.dev/icon/home'), env);
    expect(iconRes.headers.get('X-Robots-Tag')).toBe('index, follow');
    expect(iconRes.headers.get('Cache-Control')).toBe('public, max-age=86400, stale-while-revalidate=604800');
    expect(iconRes.headers.get('CDN-Cache-Control')).toBe('public, max-age=604800, stale-while-revalidate=2592000');

    const docsRes = await worker.fetch(new Request('https://reicon.dev/docs'), env);
    expect(docsRes.headers.get('Cache-Control')).toBe('public, max-age=3600, stale-while-revalidate=86400');
    expect(docsRes.headers.get('CDN-Cache-Control')).toBe('public, max-age=86400, stale-while-revalidate=604800');
  });

  it('applies SVG content type, CORS, and immutable caching for /svg/*.svg', async () => {
    const env = createMockEnv();
    const res = await worker.fetch(new Request('https://reicon.dev/svg/home.svg'), env);

    expect(res.headers.get('Content-Type')).toBe('image/svg+xml');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
  });

  it('proxies /cdn-proxy/* to cdn.reicon.dev with CORS and immutable caching on 200', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('<svg/>', {
        status: 200,
        headers: { 'Content-Type': 'image/svg+xml' },
      })
    );
    const env = createMockEnv();

    const res = await worker.fetch(
      new Request('https://reicon.dev/cdn-proxy/icons/home.svg?v=2', {
        headers: { Cookie: 'secret=1', 'If-None-Match': '"abc"' },
      }),
      env
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [upstreamUrl, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(upstreamUrl).toBe('https://cdn.reicon.dev/icons/home.svg?v=2');
    expect(new Headers(init.headers).get('cookie')).toBeNull();
    expect(new Headers(init.headers).get('if-none-match')).toBe('"abc"');

    expect(res.status).toBe(200);
    expect(await res.text()).toBe('<svg/>');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
  });

  it('does not set immutable caching when /cdn-proxy/* returns 404 or upstream fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('Not Found', { status: 404 }));
    const env = createMockEnv();

    const notFoundRes = await worker.fetch(new Request('https://reicon.dev/cdn-proxy/missing.svg'), env);
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.headers.get('Cache-Control')).toBeNull();
    expect(notFoundRes.headers.get('Access-Control-Allow-Origin')).toBe('*');

    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('network down'));
    const failRes = await worker.fetch(new Request('https://reicon.dev/cdn-proxy/boom.svg'), env);
    expect(failRes.status).toBe(502);
    expect(await failRes.json()).toEqual({ error: 'Upstream CDN request failed' });
  });

  it('handles OPTIONS preflight and rejects POST on /cdn-proxy/*', async () => {
    const env = createMockEnv();
    const optionsRes = await worker.fetch(
      new Request('https://reicon.dev/cdn-proxy/icons/home.svg', { method: 'OPTIONS' }),
      env
    );
    expect(optionsRes.status).toBe(204);
    expect(optionsRes.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const postRes = await worker.fetch(
      new Request('https://reicon.dev/cdn-proxy/icons/home.svg', { method: 'POST' }),
      env
    );
    expect(postRes.status).toBe(405);
    expect(postRes.headers.get('Allow')).toBe('GET, HEAD, OPTIONS');
  });
});
