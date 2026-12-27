import CoreGraphics
import SwiftUI

/// Visual weight style for a Reicon icon.
public enum ReiconWeight: String, CaseIterable, Sendable {
    case outline = "Outline"
    case filled = "Filled"
}

/// A single vector primitive layer inside a 24x24 Reicon icon.
public struct ReiconLayer: Sendable {
    public let d: String
    public let isStroke: Bool
    public let strokeWidth: CGFloat
    public let lineCap: CGLineCap
    public let lineJoin: CGLineJoin
    public let miterLimit: CGFloat
    public let eoFill: Bool
    public let opacity: Double
    public let dash: [CGFloat]
    public let transform: CGAffineTransform?

    public init(
        _ d: String,
        isStroke: Bool = false,
        strokeWidth: CGFloat = 1.5,
        lineCap: CGLineCap = .round,
        lineJoin: CGLineJoin = .round,
        miterLimit: CGFloat = 4,
        eoFill: Bool = false,
        opacity: Double = 1.0,
        dash: [CGFloat] = [],
        transform: CGAffineTransform? = nil
    ) {
        self.d = d
        self.isStroke = isStroke
        self.strokeWidth = strokeWidth
        self.lineCap = lineCap
        self.lineJoin = lineJoin
        self.miterLimit = miterLimit
        self.eoFill = eoFill
        self.opacity = opacity
        self.dash = dash
        self.transform = transform
    }

    /// Parses this layer into a `Path` in the 24x24 coordinate space (with any affine transform baked in).
    public func path() -> Path {
        let raw = SVGPathParser.parse(d)
        if let t = transform {
            return raw.applying(t)
        }
        return raw
    }
}

/// Metadata and vector layers for a Reicon icon.
public struct ReiconIconData: Sendable {
    public let name: String
    public let category: String
    public let outline: [ReiconLayer]
    public let filled: [ReiconLayer]

    public init(name: String, category: String, outline: [ReiconLayer], filled: [ReiconLayer]) {
        self.name = name
        self.category = category
        self.outline = outline
        self.filled = filled
    }

    /// Returns the layers for the requested weight, falling back to the available weight if only one exists.
    public func layers(for weight: ReiconWeight) -> [ReiconLayer] {
        switch weight {
        case .outline:
            return outline.isEmpty ? filled : outline
        case .filled:
            return filled.isEmpty ? outline : filled
        }
    }

    /// Convenience builder returning a SwiftUI view.
    public func view(
        size: CGFloat = 24,
        weight: ReiconWeight = .outline,
        color: Color? = nil
    ) -> ReiconIcon {
        ReiconIcon(self, size: size, weight: weight, color: color)
    }
}

/// A SwiftUI `Shape` combining all layers of a Reicon icon scaled to fit the target `CGRect`.
public struct ReiconShape: Shape {
    public let icon: ReiconIconData
    public let weight: ReiconWeight

    public init(icon: ReiconIconData, weight: ReiconWeight = .outline) {
        self.icon = icon
        self.weight = weight
    }

    public func path(in rect: CGRect) -> Path {
        let scale = min(rect.width, rect.height) / 24.0
        let tx = rect.midX - 12.0 * scale
        let ty = rect.midY - 12.0 * scale
        let fit = CGAffineTransform(a: scale, b: 0, c: 0, d: scale, tx: tx, ty: ty)

        var combined = Path()
        for layer in icon.layers(for: weight) {
            combined.addPath(layer.path().applying(fit))
        }
        return combined
    }
}

/// A crisp SwiftUI `View` that renders both fill and stroke Reicon layers accurately.
public struct ReiconIcon: View {
    public let icon: ReiconIconData
    public let size: CGFloat
    public let weight: ReiconWeight
    public let color: Color?

    public init(
        _ icon: ReiconIconData,
        size: CGFloat = 24,
        weight: ReiconWeight = .outline,
        color: Color? = nil
    ) {
        self.icon = icon
        self.size = size
        self.weight = weight
        self.color = color
    }

    public var body: some View {
        let layers = icon.layers(for: weight)
        Canvas { context, canvasSize in
            let scale = min(canvasSize.width, canvasSize.height) / 24.0
            let tx = (canvasSize.width - 24.0 * scale) / 2.0
            let ty = (canvasSize.height - 24.0 * scale) / 2.0
            let fit = CGAffineTransform(a: scale, b: 0, c: 0, d: scale, tx: tx, ty: ty)

            for layer in layers {
                var ctx = context
                if layer.opacity < 1.0 {
                    ctx.opacity = layer.opacity
                }
                let p = layer.path().applying(fit)
                let shading: GraphicsContext.Shading = .foreground

                if layer.isStroke {
                    ctx.stroke(
                        p,
                        with: shading,
                        style: StrokeStyle(
                            lineWidth: layer.strokeWidth * scale,
                            lineCap: layer.lineCap,
                            lineJoin: layer.lineJoin,
                            miterLimit: layer.miterLimit,
                            dash: layer.dash.map { $0 * scale }
                        )
                    )
                } else {
                    ctx.fill(p, with: shading, style: FillStyle(eoFill: layer.eoFill))
                }
            }
        }
        .frame(width: size, height: size)
        .modifier(OptionalForegroundModifier(color: color))
        .accessibilityLabel(Text(icon.name.replacingOccurrences(of: "-", with: " ")))
    }
}

private struct OptionalForegroundModifier: ViewModifier {
    let color: Color?

    func body(content: Content) -> some View {
        if let color {
            content.foregroundStyle(color)
        } else {
            content
        }
    }
}

/// Namespace for generated Reicon icon constants (e.g., `Reicon.home`, `Reicon.search3`).
public enum Reicon {}
