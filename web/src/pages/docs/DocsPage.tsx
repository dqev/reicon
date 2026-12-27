import DocsLeftSidebar from '@/components/docs/sidebar/Left';
import DocsRightSidebar from '@/components/docs/sidebar/Right';
import DocsMobileNav from '@/components/docs/sidebar/Mobile';
import { docsSidebarStyles } from '@/components/docs/sidebar/styles';
import { useDocs } from './useDocs';
import DocsHelmet from './DocsHelmet';
import DocsContent from './DocsContent';

export default function DocsPage() {
  const {
    framework,
    fwParam,
    activeSection,
    copiedField,
    mobileNavOpen,
    setMobileNavOpen,
    dropdownOpen,
    setDropdownOpen,
    copiedPage,
    openDropdown,
    setOpenDropdown,
    toastMessage,
    otpIndicatorStyle,
    contentRef,
    dropdownRef,
    openDropdownRef,
    mobileNavRef,
    otpListRef,
    frameworkSectionId,
    frameworkLabel,
    introItems,
    onThisPage,
    githubUrl,
    githubEditUrl,
    copyToClipboard,
    handleCopyPageMarkdown,
    openInLLM,
    prevFw,
    nextFw,
    navigatePrevFw,
    navigateNextFw,
    scrollTo,
    switchFramework,
    isStandaloneFramework,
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
  } = useDocs();

  return (
    <div className="flex-1">
      <DocsHelmet framework={fwParam} />

      <div className="max-w-[1240px] mx-auto w-full flex flex-1 pt-2 md:pt-4 px-5 md:px-10">
        <style>{docsSidebarStyles}</style>

        <DocsLeftSidebar
          framework={framework}
          fwParam={fwParam}
          frameworkSectionId={frameworkSectionId}
          frameworkLabel={frameworkLabel}
          dropdownOpen={dropdownOpen}
          setDropdownOpen={setDropdownOpen}
          dropdownRef={dropdownRef}
          introItems={introItems}
          activeSection={activeSection}
          onNavClick={scrollTo}
          onFrameworkSwitch={switchFramework}
        />

        <DocsMobileNav
          mobileNavRef={mobileNavRef}
          mobileNavOpen={mobileNavOpen}
          setMobileNavOpen={setMobileNavOpen}
          framework={framework}
          fwParam={fwParam}
          activeSection={activeSection}
          onThisPage={onThisPage}
          onNavClick={scrollTo}
          onFrameworkSwitch={switchFramework}
        />

        <DocsContent
          contentRef={contentRef}
          fwParam={fwParam}
          framework={framework}
          switchFramework={switchFramework}
          copiedField={copiedField}
          copyToClipboard={copyToClipboard}
          toastMessage={toastMessage}
          isStandaloneFramework={isStandaloneFramework}
          copiedPage={copiedPage}
          openDropdown={openDropdown}
          openDropdownRef={openDropdownRef}
          githubEditUrl={githubEditUrl}
          githubUrl={githubUrl}
          handleCopyPageMarkdown={handleCopyPageMarkdown}
          setOpenDropdown={setOpenDropdown}
          openInLLM={openInLLM}
          prevFw={prevFw}
          nextFw={nextFw}
          navigatePrevFw={navigatePrevFw}
          navigateNextFw={navigateNextFw}
          vanillaDocs={vanillaDocs}
          reactDocs={reactDocs}
          angularDocs={angularDocs}
          reactNativeDocs={reactNativeDocs}
          vueDocs={vueDocs}
          nuxtDocs={nuxtDocs}
          svelteDocs={svelteDocs}
          astroDocs={astroDocs}
          honoDocs={honoDocs}
          solidDocs={solidDocs}
          preactDocs={preactDocs}
          qwikDocs={qwikDocs}
          figmaDocs={figmaDocs}
          vscodeDocs={vscodeDocs}
          mcpDocs={mcpDocs}
          spriteDocs={spriteDocs}
          svgDocs={svgDocs}
          flutterDocs={flutterDocs}
          composeDocs={composeDocs}
          swiftDocs={swiftDocs}
          laravelDocs={laravelDocs}
          railsDocs={railsDocs}
          blazorDocs={blazorDocs}
          codemodDocs={codemodDocs}
          propsDocs={propsDocs}
          weightsDocs={weightsDocs}
          typescriptDocs={typescriptDocs}
          stylingDocs={stylingDocs}
          accessibilityDocs={accessibilityDocs}
          performanceDocs={performanceDocs}
          troubleshootingDocs={troubleshootingDocs}
        />

        <DocsRightSidebar
          onThisPage={onThisPage}
          activeSection={activeSection}
          otpIndicatorStyle={otpIndicatorStyle}
          otpListRef={otpListRef}
          onNavClick={scrollTo}
        />
      </div>

    </div>
  );
}
