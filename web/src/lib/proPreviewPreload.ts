import { loadProManifest, type ProVariant } from './proApi';

const preloadedSheets = new Set<string>();

export function preloadProCategorySheet(variant: ProVariant, category: string): void {
  if (typeof window === 'undefined' || !category) return;
  const key = `${variant}/${category}`;
  if (preloadedSheets.has(key)) return;
  preloadedSheets.add(key);

  const img = new Image();
  img.decoding = 'async';
  img.src = `/pro/${variant}/${category}.webp`;
}

export async function preloadProPreviews(variant: ProVariant, category?: string): Promise<void> {
  const manifest = await loadProManifest();
  if (!manifest) return;
  if (category && category !== 'all' && category !== 'ui' && manifest.categories[category]) {
    preloadProCategorySheet(variant, category);
  }
}
