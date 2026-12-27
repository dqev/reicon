# Using Reicon with Swift & SwiftUI

The official Swift & SwiftUI package for Reicon. Import 2,707+ handcrafted icons as native SwiftUI views and `Shape` types backed by parsed vector layers - no WebView or SVG runtime required.

Supports iOS 15+, macOS 12+, tvOS 15+, and watchOS 8+ via Swift Package Manager (Swift 5.9+).

## What you can accomplish
- Render icons with `ReiconIcon`, `.view()`, or as a customizable SwiftUI `Shape` (`ReiconShape`)
- Use both `.outline` and `.filled` weights across all 2,707+ icons
- Style icons with native SwiftUI foreground colors and modifiers
- Look up icons dynamically at runtime with `Reicon.named(_:)`
- Full `Sendable` and accessibility label support built in
- Zero third-party dependencies - pure Swift, SwiftUI, and CoreGraphics

---

## Installation (Swift Package Manager)

Add Reicon to your `Package.swift`:

```swift
dependencies: [
    .package(url: "https://github.com/dqev/reicon-swift.git", from: "1.0.0")
]
```

Or in Xcode: **File -> Add Package Dependencies...** and paste `https://github.com/dqev/reicon-swift.git`.

---

## Basic Usage

Import `SwiftUI` and `Reicon`, then render icons using `ReiconIcon`, the `.view()` convenience method, or `ReiconShape`.

```swift
import SwiftUI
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
}
```

---

## Size, Weight & Color

`ReiconIcon` accepts `size` (`CGFloat`, default `24`), `weight` (`ReiconWeight`, `.outline` or `.filled`), and an optional `color` (`Color?`, inheriting `.foregroundStyle` when omitted).

```swift
// Size
ReiconIcon(Reicon.home, size: 16)
ReiconIcon(Reicon.home, size: 24)
ReiconIcon(Reicon.home, size: 32)

// Weight
ReiconIcon(Reicon.star, weight: .outline)
ReiconIcon(Reicon.star, weight: .filled)

// Color (explicit or inherited from parent foregroundStyle)
ReiconIcon(Reicon.heart, weight: .filled, color: .pink)
ReiconIcon(Reicon.shieldCheck, color: Color(red: 0.61, green: 0.54, blue: 0.98))
```

Use `ReiconShape` when you want gradients, custom strokes, masks, or clip shapes:

```swift
ReiconShape(icon: Reicon.star, weight: .filled)
    .fill(LinearGradient(colors: [.orange, .pink], startPoint: .top, endPoint: .bottom))
    .frame(width: 32, height: 32)
```

---

## Lookup by Name

Use `Reicon.named(_:)` to resolve an icon dynamically from a kebab-case string (for example, from server-driven UI or config files):

```swift
if let icon = Reicon.named("home") {
    icon.view(size: 24, weight: .outline)
}
```

You can also iterate over `Reicon.allIcons` to build icon pickers or debug galleries.

---

## Complete SwiftUI Example

```swift
import SwiftUI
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
}
```
