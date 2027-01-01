export const PRO_VARIANTS = [
  'duotone',
  'duostroke',
  'contrast',
  'broken',
  'glass',
  'clay',
] as const;

export type ProVariant = (typeof PRO_VARIANTS)[number];
export type IconVariant = 'outline' | 'filled' | ProVariant;

export const MASK_PRO_VARIANTS = new Set<ProVariant>([
  'duotone',
  'duostroke',
  'contrast',
  'broken',
]);

export const RASTER_PRO_VARIANTS = new Set<ProVariant>([
  'glass',
  'clay',
]);

export const PRO_PRICING_URL = 'https://pro.reicon.dev/pricing';
export const PRO_LOGIN_URL = 'https://pro.reicon.dev/login';
export const PRO_TEAM_MAILTO =
  'mailto:hello@reicon.dev?subject=Reicon%20Pro%20Team%20License';

export interface PreviewCategoryMeta {
  cols: number;
  rows: number;
  count: number;
}

export interface PreviewManifest {
  version: number;
  cell: number;
  freeCount: number;
  freeNames: string[];
  categories: Record<string, PreviewCategoryMeta>;
  positions: Record<string, number>;
}

const PRO_VARIANT_SET = new Set<string>(PRO_VARIANTS);

export function isProVariant(variant?: string | null): variant is ProVariant {
  if (!variant) return false;
  return PRO_VARIANT_SET.has(variant.toLowerCase());
}

export function normalizeProVariant(variant: string): ProVariant | null {
  const lower = variant.toLowerCase();
  return PRO_VARIANT_SET.has(lower) ? (lower as ProVariant) : null;
}

export function formatVariantLabel(variant: string): string {
  const lower = variant.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

let manifestCache: PreviewManifest | null = null;
let manifestPromise: Promise<PreviewManifest | null> | null = null;

export function getCachedProManifest(): PreviewManifest | null {
  return manifestCache;
}

export async function loadProManifest(): Promise<PreviewManifest | null> {
  if (manifestCache) return manifestCache;
  if (!manifestPromise) {
    manifestPromise = fetch('/pro/manifest.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<PreviewManifest>;
      })
      .then((data) => {
        manifestCache = data;
        return data;
      })
      .catch(() => null);
  }
  return manifestPromise;
}
