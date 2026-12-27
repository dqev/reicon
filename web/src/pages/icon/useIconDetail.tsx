import { useParams, useSearchParams } from 'react-router-dom';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { FaReact } from 'react-icons/fa';
import { IoLogoJavascript } from 'react-icons/io5';
import { SiSvelte } from 'react-icons/si';
import { AngularIcon } from '@/components/docs/framework/icons';
import { VueLogo, NuxtLogo, FlutterLogo, ComposeLogo, AstroLogo, CdnLogo, HonoLogo, SolidLogo, PreactLogo, QwikLogo, SpriteLogo, SwiftLogo, LaravelLogo, RailsLogo, BlazorLogo } from './Snippets';
import { loadIconData } from '@/lib/icon-data';
import { waitForReicon } from '@/lib/reicon-loader';
import { track } from '@/lib/analytics';
import { isProVariant, normalizeProVariant, type IconVariant } from '@/lib/proApi';
import { preloadProPreviews } from '@/lib/proPreviewPreload';
import {
  copyToClipboard as copyUtils,
  copySvg as copySvgUtils,
  downloadSvg as downloadSvgUtils,
  downloadAsPng as downloadPngUtils,
  downloadAsWebp as downloadWebpUtils,
} from './utils';

function resolveWeightParam(raw: string | null): IconVariant {
  const lower = raw?.toLowerCase();
  if (lower === 'filled') return 'filled';
  if (lower) {
    const pro = normalizeProVariant(lower);
    if (pro) return pro;
  }
  return 'outline';
}

export default function useIconDetail() {
  const { name } = useParams<{ name: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeWeight, setActiveWeightState] = useState<IconVariant>(() =>
    resolveWeightParam(searchParams.get('weight'))
  );

  const setActiveWeight = useCallback((w: IconVariant) => {
    setActiveWeightState(w);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('weight', w);
    setSearchParams(newParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const [previewSize, setPreviewSize] = useState(128);
  const [toast, setToast] = useState<string | null>(null);
  const [exportSize, setExportSize] = useState(24);
  const [codeTab, setCodeTab] = useState<'vanilla' | 'cdn' | 'react' | 'angular' | 'react-native' | 'vue' | 'nuxt' | 'svelte' | 'astro' | 'hono' | 'solid' | 'preact' | 'qwik' | 'sprite' | 'laravel' | 'rails' | 'blazor' | 'flutter' | 'compose' | 'swift' | 'direct'>('vanilla');
  const [iconCategory, setIconCategory] = useState('');
  const [iconCategorySlug, setIconCategorySlug] = useState('');
  const [contributorGithub, setContributorGithub] = useState<string | null>(null);
  const [useCustomColor, setUseCustomColor] = useState(false);
  const [customColor, setCustomColor] = useState('#9B8AFB');
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const [iconNames, setIconNames] = useState<Record<string, string> | null>(null);

  const pascalName = useMemo(() => name
    ? name.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('')
    : '', [name]);

  const flutterName = useMemo(() => pascalName
    ? pascalName.charAt(0).toLowerCase() + pascalName.slice(1)
    : '', [pascalName]);

  const flashToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const handleCopy = useCallback((text: string, field: string) => {
    if (name && (field === 'jsx' || field.startsWith('code-'))) {
      track('icon_copy', {
        icon_name: name,
        format: field === 'jsx' ? 'jsx' : field.slice(5),
      });
    }
    return copyUtils(text, field, setCopiedField, flashToast);
  }, [name, flashToast]);

  const handleCopySvg = useCallback(async () => {
    if (isProVariant(activeWeight)) return;
    await copySvgUtils(name || '', activeWeight, useCustomColor, customColor, setCopiedField, flashToast, exportSize);
    if (name) track('icon_copy', { icon_name: name, format: 'svg' });
  }, [name, activeWeight, useCustomColor, customColor, flashToast, exportSize]);

  const handleDownloadSvg = useCallback(async () => {
    if (isProVariant(activeWeight)) return;
    await downloadSvgUtils(name || '', activeWeight, exportSize, useCustomColor, customColor, flashToast);
    if (name) track('icon_download', { icon_name: name, format: 'svg' });
  }, [name, activeWeight, exportSize, useCustomColor, customColor, flashToast]);

  const handleDownloadPng = useCallback(async () => {
    if (isProVariant(activeWeight)) return;
    await downloadPngUtils(name || '', activeWeight, exportSize, useCustomColor, customColor, flashToast);
    if (name) track('icon_download', { icon_name: name, format: 'png' });
  }, [name, activeWeight, exportSize, useCustomColor, customColor, flashToast]);

  const handleDownloadWebp = useCallback(async () => {
    if (isProVariant(activeWeight)) return;
    await downloadWebpUtils(name || '', activeWeight, exportSize, useCustomColor, customColor, flashToast);
    if (name) track('icon_download', { icon_name: name, format: 'webp' });
  }, [name, activeWeight, exportSize, useCustomColor, customColor, flashToast]);

  const reset = useCallback(() => {
    setActiveWeight('outline');
    setPreviewSize(128);
    setUseCustomColor(false);
    setCustomColor('#9B8AFB');
    setIsColorPickerOpen(false);
  }, [setActiveWeight]);

  const fw = activeWeight === 'filled';
  const isProWeight = isProVariant(activeWeight);

  const vanillaRaw = `import { ${pascalName} } from 'reicon';\n\nconst icon = ${pascalName}({ size: 24${fw ? ", weight: 'Filled'" : ''} });\ndocument.body.appendChild(icon);`;
  const cdnRaw = `<script src="https://unpkg.com/reicon@latest/cdn/reicon.js"><\/script>\n<re-icon icon="${name}"${fw ? ' weight="filled"' : ''}></re-icon>`;
  const reactRaw = `import { ${pascalName} } from 'reicon-react';\n\n<${pascalName} size={24}${fw ? ' weight="Filled"' : ''} />`;
  const angularRaw = `import { Component } from '@angular/core';\nimport { ${pascalName}Component } from 'reicon-angular';\n\n// Add ${pascalName}Component to @Component({ imports: [...] })\n<ri-${name} [size]="24"${fw ? ' weight="Filled"' : ''}></ri-${name}>`;
  const reactNativeRaw = `import { ${pascalName} } from 'reicon-react-native';\n\n<${pascalName} size={24}${fw ? ' weight="Filled"' : ''} />`;
  const vueRaw = `import { ${pascalName} } from 'reicon-vue';\n\n<${pascalName} :size="24"${fw ? ' weight="Filled"' : ''} />`;
  const nuxtRaw = `<Reicon name="${name}" :size="24"${fw ? ' weight="Filled"' : ''} />`;
  const svelteRaw = `<script>\n  import { ${pascalName} } from 'reicon-svelte';\n</script>\n\n<${pascalName} size={24}${fw ? ' weight="Filled"' : ''} />`;
  const astroRaw = `---\nimport { ${pascalName} } from 'reicon-astro';\n---\n\n<${pascalName} size={24}${fw ? ' weight="Filled"' : ''} />`;
  const honoRaw = `import { ${pascalName} } from 'reicon-hono';\n\n<${pascalName} size={24}${fw ? ' weight="Filled"' : ''} />`;
  const solidRaw = `import { ${pascalName} } from 'reicon-solid';\n\n<${pascalName} size={24}${fw ? ' weight="Filled"' : ''} />`;
  const preactRaw = `import { ${pascalName} } from 'reicon-preact';\n\n<${pascalName} size={24}${fw ? ' weight="Filled"' : ''} />`;
  const qwikRaw = `import { ${pascalName} } from 'reicon-qwik';\n\n<${pascalName} size={24}${fw ? ' weight="Filled"' : ''} />`;
  const spriteRaw = `<svg class="reicon">\n  <use href="/reicon.svg#reicon-${name}${fw ? '-filled' : ''}"></use>\n</svg>`;
  const laravelRaw = `<x-reicon name="${name}" size="24"${fw ? ' weight="Filled"' : ''} />`;
  const railsRaw = `<%= reicon "${name}", size: 24${fw ? ', weight: :filled' : ''} %>`;
  const blazorRaw = `<ReiconIcon Name="${name}" Size="24"${fw ? ' Weight="ReiconWeight.Filled"' : ''} />`;
  const swiftRaw = `import SwiftUI\nimport Reicon\n\nReicon.${flutterName}.view(size: 24, weight: .${fw ? 'filled' : 'outline'})`;
  const flutterRaw = `import 'package:flutter_svg/flutter_svg.dart';\nimport 'package:reicon_flutter/reicon_flutter.dart';\n\nSvgPicture.string(\n  reiconSvg(Reicon.${fw ? 'filled' : 'outline'}.${flutterName}),\n  width: 24,\n  height: 24,\n)`;
  const directRaw = `import ${pascalName} from 'reicon-react/icons/${pascalName}';`;
  const composeRaw = `import dev.reicon.${pascalName}\nimport dev.reicon.ReiconIcon\n\nReiconIcon(${pascalName}.${fw ? 'Filled' : 'Outline'}, contentDescription = "${pascalName}")`;

  const CODE_TABS = useMemo(() => [
    { id: 'vanilla' as const, label: 'JS', icon: <IoLogoJavascript className="text-yellow-400" size={14} />, raw: vanillaRaw },
    { id: 'cdn' as const, label: 'CDN', icon: <CdnLogo />, raw: cdnRaw },
    { id: 'react' as const, label: 'React', icon: <FaReact className="text-[#61DAFB]" size={14} />, raw: reactRaw },
    { id: 'angular' as const, label: 'Angular', icon: <AngularIcon size={14} />, raw: angularRaw },
    { id: 'react-native' as const, label: 'Native', icon: <FaReact className="text-[#61DAFB]" size={14} />, raw: reactNativeRaw },
    { id: 'vue' as const, label: 'Vue', icon: <VueLogo />, raw: vueRaw },
    { id: 'nuxt' as const, label: 'Nuxt', icon: <NuxtLogo />, raw: nuxtRaw },
    { id: 'svelte' as const, label: 'Svelte', icon: <SiSvelte className="text-[#FF3E00]" size={14} />, raw: svelteRaw },
    { id: 'astro' as const, label: 'Astro', icon: <AstroLogo />, raw: astroRaw },
    { id: 'hono' as const, label: 'Hono', icon: <HonoLogo />, raw: honoRaw },
    { id: 'solid' as const, label: 'Solid', icon: <SolidLogo />, raw: solidRaw },
    { id: 'preact' as const, label: 'Preact', icon: <PreactLogo />, raw: preactRaw },
    { id: 'qwik' as const, label: 'Qwik', icon: <QwikLogo />, raw: qwikRaw },
    { id: 'sprite' as const, label: 'Sprite', icon: <SpriteLogo />, raw: spriteRaw },
    { id: 'laravel' as const, label: 'Laravel', icon: <LaravelLogo />, raw: laravelRaw },
    { id: 'rails' as const, label: 'Rails', icon: <RailsLogo />, raw: railsRaw },
    { id: 'blazor' as const, label: 'Blazor', icon: <BlazorLogo />, raw: blazorRaw },
    { id: 'flutter' as const, label: 'Flutter', icon: <FlutterLogo />, raw: flutterRaw },
    { id: 'compose' as const, label: 'Compose', icon: <ComposeLogo />, raw: composeRaw },
    { id: 'swift' as const, label: 'Swift', icon: <SwiftLogo />, raw: swiftRaw },
    { id: 'direct' as const, label: 'Direct', icon: <FaReact className="text-[#61DAFB]" size={14} />, raw: directRaw },
  ], [vanillaRaw, cdnRaw, reactRaw, angularRaw, reactNativeRaw, vueRaw, nuxtRaw, svelteRaw, astroRaw, honoRaw, solidRaw, preactRaw, qwikRaw, spriteRaw, laravelRaw, railsRaw, blazorRaw, flutterRaw, composeRaw, swiftRaw, directRaw]);

  const activeTab = CODE_TABS.find((t) => t.id === codeTab) || CODE_TABS[0];

  useEffect(() => {
    setActiveWeightState(resolveWeightParam(searchParams.get('weight')));
  }, [name, searchParams]);

  useEffect(() => {
    const proVariant = normalizeProVariant(activeWeight);
    if (proVariant) {
      preloadProPreviews(proVariant, iconCategorySlug || undefined).catch(() => {});
    }
  }, [activeWeight, iconCategorySlug]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await loadIconData();
        if (cancelled) return;
        setIconNames(data.iconNames);
        if (name && data.searchIndex) {
          const entry = data.searchIndex.find((item) => item.n === name);
          if (entry?.c) {
            setIconCategorySlug(entry.c);
            setIconCategory(entry.c.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
          }
        }
      } catch {}
    })();
    return () => { cancelled = true; };
  }, [name]);

  useEffect(() => {
    if (!name) return;
    let cancelled = false;
    (async () => {
      try {
        await waitForReicon();
        if (cancelled) return;
        const cat = window.Reicon?.categoryOf?.(name);
        if (cat) {
          setIconCategorySlug(cat);
          setIconCategory(cat.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
        }
      } catch {}
    })();
    return () => { cancelled = true; };
  }, [name]);

  useEffect(() => {
    if (!name) return;
    let cancelled = false;
    (async () => {
      try {
        await waitForReicon();
        if (cancelled) return;
        const gh = window.Reicon?.contributorOf?.(name);
        setContributorGithub(gh ?? null);
      } catch {}
    })();
    return () => { cancelled = true; };
  }, [name]);

  const pageTitle = `${pascalName} Icon \u2014 Reicon`;
  const pageDesc = `Free ${pascalName} SVG icon from Reicon. Outline & filled weights. MIT licensed.`;
  const pageUrl = `https://reicon.dev/icon/${name}`;

  const relatedIcons = useMemo(() => {
    if (!name || !iconNames) return [];
    const allNames = Object.keys(iconNames) as string[];
    const prefix = name.replace(/-?\d+$/, '').replace(/-[^-]+$/, '');
    const related = allNames.filter(
      (n) => n !== name && (n.startsWith(prefix + '-') || n.startsWith(prefix) || name.startsWith(n.replace(/-?\d+$/, '')))
    );
    const getHash = (str: string) => {
      let h = 0;
      for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
      return h;
    };
    return related.sort((a, b) => getHash(a + name) - getHash(b + name)).slice(0, 14);
  }, [name, iconNames]);

  return {
    name,
    copiedField, activeWeight, isProWeight, previewSize, toast, exportSize,
    codeTab, iconCategory, iconCategorySlug, contributorGithub, useCustomColor, customColor,
    isColorPickerOpen, pascalName, fw, relatedIcons,
    setCopiedField, setActiveWeight, setPreviewSize, setExportSize,
    setCodeTab, setUseCustomColor, setCustomColor, setIsColorPickerOpen,
    setToast,
    flashToast, handleCopy, handleCopySvg,
    handleDownloadSvg, handleDownloadPng, handleDownloadWebp,
    reset, CODE_TABS, activeTab,
    pageTitle, pageDesc, pageUrl,
    iconNames,
  };
}
