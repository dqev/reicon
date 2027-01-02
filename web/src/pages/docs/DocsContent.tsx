import DocsOverview from './DocsOverview';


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

            {/* Base /docs overview route */}
            {!fwParam ? (
              <DocsOverview vanillaDocs={vanillaDocs} switchFramework={switchFramework} />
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
          <div className="fixed bottom-6 right-6 z-[999] bg-[#1a1a1a] card-inset-elevated text-text-base text-sm px-4 py-2.5 rounded-xl flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </main>
  );
}
