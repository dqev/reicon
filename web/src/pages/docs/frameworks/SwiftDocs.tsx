import SectionHeader from '@/components/docs/SectionHeader';
import SyntaxBlock from '@/components/docs/SyntaxBlock';
import { SwiftIcon } from '@/components/docs/framework/icons';

interface Props {
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

function renderCode(code: string) {
  return code.split('\n').map((line, index, lines) => {
    const isComment = line.trimStart().startsWith('//');
    return (
      <span key={index}>
        <span className={isComment ? 'text-text-base/30' : 'text-text-base/80'}>{line}</span>
        {index < lines.length - 1 ? '\n' : null}
      </span>
    );
  });
}

const SPM_CODE = `dependencies: [
    .package(url: "https://github.com/dqev/reicon-swift.git", from: "1.0.0")
]`;

const BASIC_CODE = `import SwiftUI
import Reicon

struct ExampleView: View {
    var body: some View {
        HStack(spacing: 16) {
            ReiconIcon(Reicon.home, size: 24, weight: .outline, color: .accentColor)
            Reicon.search3.view(size: 24, weight: .filled)
            ReiconShape(icon: Reicon.heart, weight: .filled)
                .fill(.pink)
                .frame(width: 24, height: 24)
        }
    }
}`;

const CUSTOMIZE_CODE = `// Size
ReiconIcon(Reicon.home, size: 16)
ReiconIcon(Reicon.home, size: 24)
ReiconIcon(Reicon.home, size: 32)

// Weight
ReiconIcon(Reicon.star, weight: .outline)
ReiconIcon(Reicon.star, weight: .filled)

// Color (explicit or inherited from parent foregroundStyle)
ReiconIcon(Reicon.heart, weight: .filled, color: .pink)
ReiconIcon(Reicon.shieldCheck, color: Color(red: 0.61, green: 0.54, blue: 0.98))

// Gradient Shape
ReiconShape(icon: Reicon.star, weight: .filled)
    .fill(LinearGradient(colors: [.orange, .pink], startPoint: .top, endPoint: .bottom))
    .frame(width: 32, height: 32)`;

const LOOKUP_CODE = `if let icon = Reicon.named("home") {
    icon.view(size: 24, weight: .outline)
}`;

const COMPLETE_CODE = `import SwiftUI
import Reicon

struct ToolbarView: View {
    var body: some View {
        HStack(spacing: 20) {
            Button {
                // navigate home
            } label: {
                ReiconIcon(Reicon.home, size: 22)
            }

            Button {
                // open notifications
            } label: {
                ReiconIcon(Reicon.bell, size: 22, weight: .filled, color: .indigo)
            }

            HStack(spacing: 6) {
                ReiconIcon(Reicon.shieldCheck, size: 18, color: .green)
                Text("Verified")
                    .font(.subheadline.weight(.medium))
            }
        }
        .foregroundStyle(.primary)
        .padding()
    }
}`;

export default function SwiftDocs({ markdownContent, copiedField, onCopy }: Props) {
  return (
    <section id="swift-docs" data-section className="mb-16 scroll-mt-24">
      <SectionHeader
        id="swift-docs"
        title="Swift"
        level="h2"
        markdownContent={markdownContent}
        icon={<SwiftIcon size={30} />}
      />

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-6">
        The official Swift &amp; SwiftUI package for Reicon. Import 2,707+ handcrafted icons as native SwiftUI views and{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">Shape</code> types backed by parsed vector layers - no WebView or SVG runtime required. Supports iOS 15+, macOS 12+, tvOS 15+, and watchOS 8+.
      </p>

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">What you can accomplish:</p>
      <ul className="text-text-base/60 text-[15px] leading-[1.8] mb-8 space-y-1 list-disc list-inside">
        <li>Render icons with ReiconIcon, .view(), or ReiconShape</li>
        <li>Use both .outline and .filled weights across all 2,707+ icons</li>
        <li>Style icons with native SwiftUI foreground colors and modifiers</li>
        <li>Look up icons dynamically at runtime with Reicon.named(_:)</li>
        <li>Built-in Sendable conformance and accessibility labels</li>
        <li>Zero third-party dependencies - pure Swift, SwiftUI, and CoreGraphics</li>
      </ul>

      <h3 id="swift-installation" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Installation
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Add Reicon via Swift Package Manager (Swift 5.9+) in your{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">Package.swift</code>, or paste{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">https://github.com/dqev/reicon-swift.git</code> in Xcode under{' '}
        <strong>File -&gt; Add Package Dependencies...</strong>.
      </p>
      <SyntaxBlock
        title="Package.swift"
        onCopy={() => onCopy(SPM_CODE, 'swift-install')}
        copied={copiedField === 'swift-install'}
      >
        {renderCode(SPM_CODE)}
      </SyntaxBlock>

      <h3 id="swift-usage" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Basic Usage
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Import <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">Reicon</code> and render any icon as a SwiftUI view or <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">Shape</code>.
      </p>
      <SyntaxBlock
        title="ExampleView.swift"
        onCopy={() => onCopy(BASIC_CODE, 'swift-basic')}
        copied={copiedField === 'swift-basic'}
      >
        {renderCode(BASIC_CODE)}
      </SyntaxBlock>

      <h3 id="swift-customize" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Size, Weight &amp; Color
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Customize <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">size</code>,{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">weight</code>, and{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">color</code> on{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">ReiconIcon</code>, or use{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">ReiconShape</code> for gradients, masks, and custom fills.
      </p>
      <SyntaxBlock
        title="Swift"
        onCopy={() => onCopy(CUSTOMIZE_CODE, 'swift-customize')}
        copied={copiedField === 'swift-customize'}
      >
        {renderCode(CUSTOMIZE_CODE)}
      </SyntaxBlock>

      <h3 id="swift-lookup" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Lookup by Name
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Resolve icons dynamically at runtime from kebab-case names using{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">Reicon.named(_:)</code>, or iterate{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">Reicon.allIcons</code>.
      </p>
      <SyntaxBlock
        title="Lookup"
        onCopy={() => onCopy(LOOKUP_CODE, 'swift-lookup')}
        copied={copiedField === 'swift-lookup'}
      >
        {renderCode(LOOKUP_CODE)}
      </SyntaxBlock>

      <h3 id="swift-complete" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Full View Example
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        A complete toolbar combining explicit tints and inherited foreground styles:
      </p>
      <SyntaxBlock
        title="ToolbarView.swift"
        onCopy={() => onCopy(COMPLETE_CODE, 'swift-complete')}
        copied={copiedField === 'swift-complete'}
      >
        {renderCode(COMPLETE_CODE)}
      </SyntaxBlock>
    </section>
  );
}
