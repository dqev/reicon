<div align="center">

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Swift" width="200" />

### Official Reicon package for Swift & SwiftUI - 2707+ open-source icons

</div>

## Installation (Swift Package Manager)

Add to your `Package.swift`:

```swift
dependencies: [
    .package(url: "https://github.com/dqev/reicon-swift.git", from: "1.0.0")
]
```

Or in Xcode: **File -> Add Package Dependencies...** and paste `https://github.com/dqev/reicon-swift.git`.

## Quick Start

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

## Lookup by Name

```swift
if let icon = Reicon.named("home") {
    icon.view(size: 24, weight: .outline)
}
```

## License

MIT License - free for personal and commercial use.
