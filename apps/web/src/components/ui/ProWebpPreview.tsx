import { memo, useEffect, useState, type CSSProperties } from 'react';
import {
  getCachedProManifest,
  loadProManifest,
  MASK_PRO_VARIANTS,
  normalizeProVariant,
  type PreviewManifest,
} from '@/lib/proApi';
import { loadIconData } from '@/lib/icon-data';

let cachedCategoryMap: Record<string, string> | null = null;
let categoryMapPromise: Promise<Record<string, string>> | null = null;

function getSyncCategory(name: string, explicitCategory?: string): string {
  if (explicitCategory) return explicitCategory.toLowerCase();
  if (cachedCategoryMap?.[name]) return cachedCategoryMap[name].toLowerCase();
  if (typeof window !== 'undefined' && (window as any).Reicon?.categoryMap?.[name]) {
    return String((window as any).Reicon.categoryMap[name]).toLowerCase();
  }
  return '';
}

async function resolveCategoryMap(): Promise<Record<string, string>> {
  if (cachedCategoryMap) return cachedCategoryMap;
  if (!categoryMapPromise) {
    categoryMapPromise = loadIconData()
      .then((data) => {
        const map: Record<string, string> = {};
        if (data?.searchIndex) {
          for (const entry of data.searchIndex) {
            map[entry.n] = entry.c;
          }
        }
        if (typeof window !== 'undefined' && (window as any).Reicon?.categoryMap) {
          Object.assign(map, (window as any).Reicon.categoryMap);
        }
        cachedCategoryMap = map;
        return map;
      })
      .catch(() => ({}));
  }
  return categoryMapPromise;
}

interface ProWebpPreviewProps {
  name?: string;
  category?: string;
  variant: string;
  size?: number;
  color?: string;
  locked?: boolean;
  className?: string;
}

function LockIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2.5" />
      <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
    </svg>
  );
}

function ProWebpPreview({
  name = '',
  category,
  variant,
  size = 40,
  color = 'currentColor',
  locked = true,
  className = '',
}: ProWebpPreviewProps) {
  const [manifest, setManifest] = useState<PreviewManifest | null>(() => getCachedProManifest());
  const [resolvedCat, setResolvedCat] = useState<string>(() => getSyncCategory(name, category));

  useEffect(() => {
    let cancelled = false;
    if (!manifest) {
      loadProManifest().then((m) => {
        if (!cancelled && m) setManifest(m);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [manifest]);

  useEffect(() => {
    const sync = getSyncCategory(name, category);
    if (sync) {
      setResolvedCat(sync);
      return;
    }
    if (!name) return;
    let cancelled = false;
    resolveCategoryMap().then((map) => {
      if (!cancelled && map[name]) {
        setResolvedCat(map[name].toLowerCase());
      }
    });
    return () => {
      cancelled = true;
    };
  }, [name, category]);

  const normalizedVariant = normalizeProVariant(variant);
  const catMeta = resolvedCat && manifest?.categories?.[resolvedCat];
  const posIndex = name ? manifest?.positions?.[name] : undefined;
  const isLarge = size >= 72;
  const blurPx = `${Math.max(9, Math.round(size * 0.2))}px`;
  const lockSize = isLarge ? Math.min(48, Math.max(32, Math.round(size * 0.28))) : 22;

  let spriteStyle: CSSProperties | null = null;
  if (normalizedVariant && catMeta && typeof posIndex === 'number') {
    const { cols, rows } = catMeta;
    const col = posIndex % cols;
    const row = Math.floor(posIndex / cols);
    const sheetUrl = `/pro/${normalizedVariant}/${resolvedCat}.webp`;
    const sheetSize = `${cols * size}px ${rows * size}px`;
    const sheetPos = `-${col * size}px -${row * size}px`;

    if (MASK_PRO_VARIANTS.has(normalizedVariant)) {
      const resolvedColor = color === 'currentColor' ? '#ededed' : color;
      spriteStyle = {
        width: size,
        height: size,
        backgroundColor: resolvedColor,
        WebkitMaskImage: `url(${sheetUrl})`,
        maskImage: `url(${sheetUrl})`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskSize: sheetSize,
        maskSize: sheetSize,
        WebkitMaskPosition: sheetPos,
        maskPosition: sheetPos,
      };
    } else {
      spriteStyle = {
        width: size,
        height: size,
        backgroundImage: `url(${sheetUrl})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: sheetSize,
        backgroundPosition: sheetPos,
      };
    }
  }

  return (
    <span
      className={`pro-webp-box ${locked ? 'pro-webp-box-locked' : ''} ${className}`}
      style={{ width: size, height: size, ['--pro-blur' as string]: blurPx }}
      aria-label={locked ? `${name || variant} Pro preview locked` : name || variant}
    >
      {!manifest ? (
        <span className="pro-webp-placeholder" style={{ width: size, height: size }} aria-hidden="true" />
      ) : spriteStyle ? (
        <span className="pro-webp-sprite" style={spriteStyle} aria-hidden="true" />
      ) : (
        <span className="pro-webp-fallback" style={{ width: size, height: size }} aria-hidden="true" />
      )}

      {locked && (
        <span className="pro-lock-badge" aria-hidden="true">
          <LockIcon size={lockSize} />
        </span>
      )}
    </span>
  );
}

export default memo(ProWebpPreview);
