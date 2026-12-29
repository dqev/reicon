import SectionHeader from '@/components/docs/SectionHeader';
import { FrameworkIcon } from '@/components/docs/framework/icons';
import { FRAMEWORKS } from '@/components/docs/framework/constants';


import ReactDocs from './frameworks/ReactDocs';
import AngularDocs from './frameworks/AngularDocs';
import ReactNativeDocs from './frameworks/ReactNativeDocs';
import VueDocs from './frameworks/VueDocs';
import NuxtDocs from './frameworks/NuxtDocs';
import SvelteDocs from './frameworks/SvelteDocs';
import AstroDocs from './frameworks/AstroDocs';
import HonoDocs from './frameworks/HonoDocs';
import SolidDocs from './frameworks/SolidDocs';
import PreactDocs from './frameworks/PreactDocs';
import QwikDocs from './frameworks/QwikDocs';
import FlutterDocs from './frameworks/FlutterDocs';
import ComposeDocs from './frameworks/ComposeDocs';
import SwiftDocs from './frameworks/SwiftDocs';
import LaravelDocs from './frameworks/LaravelDocs';
import RailsDocs from './frameworks/RailsDocs';
import BlazorDocs from './frameworks/BlazorDocs';
import CodemodDocs from './frameworks/CodemodDocs';
import SpriteDocs from './frameworks/SpriteDocs';
import CdnDocs from './frameworks/CdnDocs';
import FigmaDocs from './guides/FigmaDocs';
import VscodeDocs from './guides/VscodeDocs';
import McpDocs from './guides/McpDocs';
import SvgDocs from './guides/SvgDocs';
import PropsTable from './reference/PropsTable';
import Weights from './reference/Weights';
import TypeScriptSection from './reference/TypeScriptSection';
import Accessibility from './guides/Accessibility';
import Styling from './guides/Styling';
import Performance from './guides/Performance';
import Troubleshooting from './guides/Troubleshooting';

interface Props {
  contentRef: React.RefObject<HTMLDivElement | null>;
  fwParam: string | undefined;
  framework: string;
  switchFramework: (fw: any) => void;
  copiedField: string | null;
  copyToClipboard: (text: string, field: string) => void;
  toastMessage: string | null;
  isStandaloneFramework: (fw: string) => boolean;
  copiedPage: boolean;
  openDropdown: boolean;
  openDropdownRef: React.RefObject<HTMLDivElement | null>;
  githubEditUrl: string;
  githubUrl: string;
  handleCopyPageMarkdown: () => void;
  setOpenDropdown: (v: boolean) => void;
  openInLLM: (platform: 'markdown' | 'v0' | 'chatgpt' | 'claude' | 'scira') => void;
  prevFw?: any;
  nextFw?: any;
  navigatePrevFw?: () => void;
  navigateNextFw?: () => void;
  vanillaDocs: string;
  reactDocs: string;
  angularDocs: string;
  reactNativeDocs: string;
  vueDocs: string;
  nuxtDocs: string;
  svelteDocs: string;
  astroDocs: string;
  honoDocs: string;
  solidDocs: string;
  preactDocs: string;
  qwikDocs: string;
  flutterDocs: string;
  composeDocs: string;
  swiftDocs: string;
  laravelDocs: string;
  railsDocs: string;
  blazorDocs: string;
  codemodDocs: string;
  figmaDocs: string;
  vscodeDocs: string;
  mcpDocs: string;
  spriteDocs: string;
  svgDocs: string;
  propsDocs: string;
  weightsDocs: string;
  typescriptDocs: string;
  stylingDocs: string;
  accessibilityDocs: string;
  performanceDocs: string;
  troubleshootingDocs: string;
}

export default function DocsContent({
  contentRef,
  fwParam,
  framework,
  switchFramework,
  copiedField,
  copyToClipboard,
  toastMessage,
  isStandaloneFramework,
  copiedPage,
  openDropdown,
  openDropdownRef,
  githubEditUrl,
  githubUrl,
  handleCopyPageMarkdown,
  setOpenDropdown,
  openInLLM,
  prevFw,
  nextFw,
  navigatePrevFw,
  navigateNextFw,
  vanillaDocs,
  reactDocs,
  angularDocs,
  reactNativeDocs,
  vueDocs,
  nuxtDocs,
  svelteDocs,
  astroDocs,
  honoDocs,
  solidDocs,
  preactDocs,
  qwikDocs,
  figmaDocs,
  vscodeDocs,
  mcpDocs,
  spriteDocs,
  svgDocs,
  flutterDocs,
  composeDocs,
  swiftDocs,
  laravelDocs,
  railsDocs,
  blazorDocs,
  codemodDocs,
  propsDocs,
  weightsDocs,
  typescriptDocs,
  stylingDocs,
  accessibilityDocs,
  performanceDocs,
  troubleshootingDocs,
}: Props) {
  const isVanilla = framework === 'vanilla';
  const isReact = framework === 'react';
  const isReactNative = framework === 'react-native';
  const isVue = framework === 'vue';
  const isSvelte = framework === 'svelte';
  const isAstro = framework === 'astro';
  const isFigma = framework === 'figma';
  const isVscode = framework === 'vscode';
  const isMcp = framework === 'mcp';
  const isSvg = framework === 'svg';
  const isFlutter = framework === 'flutter';

  return (
    <main ref={contentRef} className="flex-1 min-w-0 px-0 md:px-6 lg:px-8 xl:px-10 pt-2 md:pt-4 pb-36 lg:pb-12 overflow-x-hidden">
      <div className="w-full max-w-none">

            {/* What is Reicon - shown on base /docs route */}
            {!fwParam && (
              <>
                <section id="what-is-reicon" data-section className="mb-12 scroll-mt-24">
                  <SectionHeader id="what-is-reicon" title="What is Reicon?" level="h2" markdownContent={vanillaDocs} />
                  <p className="text-white/60 text-[15px] leading-[1.8] mb-6">
                    Reicon is a free, open-source SVG icon library featuring <strong>2,700+ handcrafted UI icons</strong>.
                    The ecosystem offers native packages for <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon</code> (vanilla JS &amp; CDN),{' '}
                    <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-react</code>,{' '}
                    <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-angular</code>,{' '}
                    <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-react-native</code>,{' '}
                    <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-vue</code>,{' '}
                    <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-svelte</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-astro</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-hono</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-solid</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-preact</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-qwik</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-sprite</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon_flutter</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-compose</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-swift</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon/reicon-laravel</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-nuxt</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-rails</code>,{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">Reicon.Blazor</code>, and{' '}
                     <code className="text-white/80 bg-white/[0.06] px-1.5 py-0.5 rounded text-[12px]">reicon-codemod</code>.
                  </p>
                  <p className="text-white/60 text-[15px] leading-[1.8]">
                    Icons come in Outline and Filled weights with zero external dependencies and full tree-shakeability.
                  </p>
                </section>
              </>
            )}

            {/* Framework selector grid - shown on base /docs route */}
            {!fwParam ? (
              <section className="mb-12">
                <h2 className="text-xl font-display font-medium text-white mb-6 tracking-tight">Choose an Integration</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {FRAMEWORKS.map((fw) => (
                    <button
                      key={fw.id}
                      onClick={() => switchFramework(fw.id)}
                      className="flex items-center gap-3.5 px-4.5 py-3.5 rounded-2xl bg-[#181818] hover:bg-[#1e1e1e] border border-white/[0.06] hover:border-white/15 text-left transition-all cursor-pointer group shadow-none"
                    >
                      <FrameworkIcon id={fw.id} size={22} className="shrink-0" />
                      <span className="text-sm font-medium text-white group-hover:text-[#9B8AFB] transition-colors truncate">
                        {fw.label}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ) : (
              framework === 'react' ? (
                <ReactDocs markdownContent={reactDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'angular' ? (
                <AngularDocs markdownContent={angularDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'react-native' ? (
                <ReactNativeDocs markdownContent={reactNativeDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'vue' ? (
                <VueDocs markdownContent={vueDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'nuxt' ? (
                <NuxtDocs markdownContent={nuxtDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'svelte' ? (
                <SvelteDocs markdownContent={svelteDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'astro' ? (
                <AstroDocs markdownContent={astroDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'hono' ? (
                <HonoDocs markdownContent={honoDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'solid' ? (
                <SolidDocs markdownContent={solidDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'preact' ? (
                <PreactDocs markdownContent={preactDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'qwik' ? (
                <QwikDocs markdownContent={qwikDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'flutter' ? (
                <FlutterDocs markdownContent={flutterDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'compose' ? (
                <ComposeDocs markdownContent={composeDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'swift' ? (
                <SwiftDocs markdownContent={swiftDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'laravel' ? (
                <LaravelDocs markdownContent={laravelDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'rails' ? (
                <RailsDocs markdownContent={railsDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'blazor' ? (
                <BlazorDocs markdownContent={blazorDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'codemod' ? (
                <CodemodDocs markdownContent={codemodDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'sprite' ? (
                <SpriteDocs markdownContent={spriteDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'figma' ? (
                <FigmaDocs markdownContent={figmaDocs} />
              ) : framework === 'vscode' ? (
                <VscodeDocs markdownContent={vscodeDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'mcp' ? (
                <McpDocs markdownContent={mcpDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : framework === 'svg' ? (
                <SvgDocs markdownContent={svgDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              ) : (
                <CdnDocs markdownContent={vanillaDocs} copiedField={copiedField} onCopy={copyToClipboard} />
              )
            )}


        {/* Shared docs sections - shown ONLY on framework pages */}
        {fwParam && !isStandaloneFramework(framework) && (
          <>
            <hr className="border-text-base/6 mb-12" />
            <PropsTable markdownContent={propsDocs} />
            <hr className="border-text-base/6 mb-12" />
            <Weights markdownContent={weightsDocs} copiedField={copiedField} onCopy={copyToClipboard} />
            <hr className="border-text-base/6 mb-12" />
            <TypeScriptSection markdownContent={typescriptDocs} copiedField={copiedField} onCopy={copyToClipboard} />
            <hr className="border-text-base/6 mb-12" />
            <Styling markdownContent={stylingDocs} copiedField={copiedField} onCopy={copyToClipboard} />
            <hr className="border-text-base/6 mb-12" />
            <Accessibility markdownContent={accessibilityDocs} copiedField={copiedField} onCopy={copyToClipboard} />
            <hr className="border-text-base/6 mb-12" />
            <Performance markdownContent={performanceDocs} copiedField={copiedField} onCopy={copyToClipboard} />
            <hr className="border-text-base/6 mb-12" />
            <Troubleshooting markdownContent={troubleshootingDocs} copiedField={copiedField} onCopy={copyToClipboard} />
          </>
        )}



        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-[999] bg-[var(--dropdown-bg)] border border-text-base/8 text-text-base text-sm px-4 py-2.5 rounded-xl flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </main>
  );
}
