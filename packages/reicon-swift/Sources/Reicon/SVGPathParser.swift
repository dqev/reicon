import CoreGraphics
import SwiftUI

/// Lightweight pure-Swift SVG path parser for Reicon's 24x24 icon paths.
/// Supports M/m, L/l, H/h, V/v, C/c, S/s, Q/q, T/t, A/a, and Z/z commands.
public enum SVGPathParser {
    public static func parse(_ d: String) -> Path {
        var path = Path()
        var scanner = Scanner(d)

        var cmd: Character = " "
        var cur = CGPoint.zero
        var start = CGPoint.zero
        var lastCtrl: CGPoint?
        var lastCmd: Character = " "

        while true {
            scanner.skipSeparators()
            if scanner.isAtEnd { break }

            if let c = scanner.peek(), c.isASCII && c.isLetter {
                cmd = scanner.next()!
            } else if cmd == " " {
                break
            }

            switch cmd {
            case "M", "m":
                let isRel = cmd == "m"
                guard let x = scanner.nextNumber(), let y = scanner.nextNumber() else { return path }
                let pt = isRel ? CGPoint(x: cur.x + x, y: cur.y + y) : CGPoint(x: x, y: y)
                path.move(to: pt)
                cur = pt
                start = pt
                lastCtrl = nil
                lastCmd = cmd
                // Subsequent coordinate pairs are treated as implicit L / l
                cmd = isRel ? "l" : "L"

            case "L", "l":
                let isRel = cmd == "l"
                guard let x = scanner.nextNumber(), let y = scanner.nextNumber() else { return path }
                let pt = isRel ? CGPoint(x: cur.x + x, y: cur.y + y) : CGPoint(x: x, y: y)
                path.addLine(to: pt)
                cur = pt
                lastCtrl = nil
                lastCmd = cmd

            case "H", "h":
                let isRel = cmd == "h"
                guard let x = scanner.nextNumber() else { return path }
                let pt = CGPoint(x: isRel ? cur.x + x : x, y: cur.y)
                path.addLine(to: pt)
                cur = pt
                lastCtrl = nil
                lastCmd = cmd

            case "V", "v":
                let isRel = cmd == "v"
                guard let y = scanner.nextNumber() else { return path }
                let pt = CGPoint(x: cur.x, y: isRel ? cur.y + y : y)
                path.addLine(to: pt)
                cur = pt
                lastCtrl = nil
                lastCmd = cmd

            case "C", "c":
                let isRel = cmd == "c"
                guard
                    let x1 = scanner.nextNumber(), let y1 = scanner.nextNumber(),
                    let x2 = scanner.nextNumber(), let y2 = scanner.nextNumber(),
                    let x = scanner.nextNumber(), let y = scanner.nextNumber()
                else { return path }
                let c1 = isRel ? CGPoint(x: cur.x + x1, y: cur.y + y1) : CGPoint(x: x1, y: y1)
                let c2 = isRel ? CGPoint(x: cur.x + x2, y: cur.y + y2) : CGPoint(x: x2, y: y2)
                let pt = isRel ? CGPoint(x: cur.x + x, y: cur.y + y) : CGPoint(x: x, y: y)
                path.addCurve(to: pt, control1: c1, control2: c2)
                lastCtrl = c2
                cur = pt
                lastCmd = cmd

            case "S", "s":
                let isRel = cmd == "s"
                guard
                    let x2 = scanner.nextNumber(), let y2 = scanner.nextNumber(),
                    let x = scanner.nextNumber(), let y = scanner.nextNumber()
                else { return path }
                let c1: CGPoint
                if let prev = lastCtrl, ["C", "c", "S", "s"].contains(lastCmd) {
                    c1 = CGPoint(x: 2 * cur.x - prev.x, y: 2 * cur.y - prev.y)
                } else {
                    c1 = cur
                }
                let c2 = isRel ? CGPoint(x: cur.x + x2, y: cur.y + y2) : CGPoint(x: x2, y: y2)
                let pt = isRel ? CGPoint(x: cur.x + x, y: cur.y + y) : CGPoint(x: x, y: y)
                path.addCurve(to: pt, control1: c1, control2: c2)
                lastCtrl = c2
                cur = pt
                lastCmd = cmd

            case "Q", "q":
                let isRel = cmd == "q"
                guard
                    let x1 = scanner.nextNumber(), let y1 = scanner.nextNumber(),
                    let x = scanner.nextNumber(), let y = scanner.nextNumber()
                else { return path }
                let c1 = isRel ? CGPoint(x: cur.x + x1, y: cur.y + y1) : CGPoint(x: x1, y: y1)
                let pt = isRel ? CGPoint(x: cur.x + x, y: cur.y + y) : CGPoint(x: x, y: y)
                path.addQuadCurve(to: pt, control: c1)
                lastCtrl = c1
                cur = pt
                lastCmd = cmd

            case "T", "t":
                let isRel = cmd == "t"
                guard let x = scanner.nextNumber(), let y = scanner.nextNumber() else { return path }
                let c1: CGPoint
                if let prev = lastCtrl, ["Q", "q", "T", "t"].contains(lastCmd) {
                    c1 = CGPoint(x: 2 * cur.x - prev.x, y: 2 * cur.y - prev.y)
                } else {
                    c1 = cur
                }
                let pt = isRel ? CGPoint(x: cur.x + x, y: cur.y + y) : CGPoint(x: x, y: y)
                path.addQuadCurve(to: pt, control: c1)
                lastCtrl = c1
                cur = pt
                lastCmd = cmd

            case "A", "a":
                let isRel = cmd == "a"
                guard
                    let rx = scanner.nextNumber(),
                    let ry = scanner.nextNumber(),
                    let rotation = scanner.nextNumber(),
                    let largeArc = scanner.nextFlag(),
                    let sweep = scanner.nextFlag(),
                    let x = scanner.nextNumber(),
                    let y = scanner.nextNumber()
                else { return path }
                let pt = isRel ? CGPoint(x: cur.x + x, y: cur.y + y) : CGPoint(x: x, y: y)
                addArc(
                    to: &path,
                    from: cur,
                    to: pt,
                    rx: abs(rx),
                    ry: abs(ry),
                    xAxisRotation: rotation,
                    largeArcFlag: largeArc,
                    sweepFlag: sweep
                )
                cur = pt
                lastCtrl = nil
                lastCmd = cmd

            case "Z", "z":
                path.closeSubpath()
                cur = start
                lastCtrl = nil
                lastCmd = cmd
                cmd = " "

            default:
                return path
            }
        }

        return path
    }

    // Converts an SVG endpoint-parameterized elliptical arc into cubic Bezier curves.
    private static func addArc(
        to path: inout Path,
        from p0: CGPoint,
        to p1: CGPoint,
        rx rawRx: CGFloat,
        ry rawRy: CGFloat,
        xAxisRotation: CGFloat,
        largeArcFlag: Bool,
        sweepFlag: Bool
    ) {
        if p0 == p1 { return }
        if rawRx == 0 || rawRy == 0 {
            path.addLine(to: p1)
            return
        }

        let phi = Double(xAxisRotation) * .pi / 180.0
        let cosPhi = cos(phi)
        let sinPhi = sin(phi)

        let dx = Double(p0.x - p1.x) / 2.0
        let dy = Double(p0.y - p1.y) / 2.0
        let x1p = cosPhi * dx + sinPhi * dy
        let y1p = -sinPhi * dx + cosPhi * dy

        var rx = Double(rawRx)
        var ry = Double(rawRy)
        let rxSq = rx * rx
        let rySq = ry * ry
        let x1pSq = x1p * x1p
        let y1pSq = y1p * y1p

        let radiiCheck = x1pSq / rxSq + y1pSq / rySq
        if radiiCheck > 1.0 {
            let scale = sqrt(radiiCheck)
            rx *= scale
            ry *= scale
        }

        let rx2 = rx * rx
        let ry2 = ry * ry
        let num = max(0.0, rx2 * ry2 - rx2 * y1pSq - ry2 * x1pSq)
        let den = rx2 * y1pSq + ry2 * x1pSq
        let factor = (largeArcFlag == sweepFlag ? -1.0 : 1.0) * sqrt(den > 0 ? num / den : 0.0)

        let cxp = factor * ((rx * y1p) / ry)
        let cyp = factor * (-(ry * x1p) / rx)

        let cx = cosPhi * cxp - sinPhi * cyp + Double(p0.x + p1.x) / 2.0
        let cy = sinPhi * cxp + cosPhi * cyp + Double(p0.y + p1.y) / 2.0

        func angle(_ ux: Double, _ uy: Double, _ vx: Double, _ vy: Double) -> Double {
            let dot = ux * vx + uy * vy
            let mag = sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy))
            let val = max(-1.0, min(1.0, mag > 0 ? dot / mag : 1.0))
            let sign = (ux * vy - uy * vx) < 0 ? -1.0 : 1.0
            return sign * acos(val)
        }

        let theta1 = angle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
        var dTheta = angle(
            (x1p - cxp) / rx, (y1p - cyp) / ry,
            (-x1p - cxp) / rx, (-y1p - cyp) / ry
        )

        if !sweepFlag && dTheta > 0 {
            dTheta -= 2.0 * .pi
        } else if sweepFlag && dTheta < 0 {
            dTheta += 2.0 * .pi
        }

        let segments = max(1, Int(ceil(abs(dTheta) / (.pi / 2.0))))
        let delta = dTheta / Double(segments)
        let alpha = (4.0 / 3.0) * tan(delta / 4.0)

        for i in 0..<segments {
            let t1 = theta1 + Double(i) * delta
            let t2 = t1 + delta

            let cos1 = cos(t1), sin1 = sin(t1)
            let cos2 = cos(t2), sin2 = sin(t2)

            let ex1 = rx * cos1, ey1 = ry * sin1
            let ex2 = rx * cos2, ey2 = ry * sin2

            let cp1x = ex1 - alpha * rx * sin1
            let cp1y = ey1 + alpha * ry * cos1
            let cp2x = ex2 + alpha * rx * sin2
            let cp2y = ey2 - alpha * ry * cos2

            func map(_ x: Double, _ y: Double) -> CGPoint {
                CGPoint(
                    x: cosPhi * x - sinPhi * y + cx,
                    y: sinPhi * x + cosPhi * y + cy
                )
            }

            path.addCurve(to: map(ex2, ey2), control1: map(cp1x, cp1y), control2: map(cp2x, cp2y))
        }
    }

    private struct Scanner {
        private let bytes: [UInt8]
        private var index: Int = 0

        init(_ s: String) {
            self.bytes = Array(s.utf8)
        }

        var isAtEnd: Bool { index >= bytes.count }

        func peek() -> Character? {
            guard index < bytes.count else { return nil }
            return Character(UnicodeScalar(bytes[index]))
        }

        mutating func next() -> Character? {
            guard index < bytes.count else { return nil }
            let ch = Character(UnicodeScalar(bytes[index]))
            index += 1
            return ch
        }

        mutating func skipSeparators() {
            while index < bytes.count {
                let b = bytes[index]
                if b == 32 || b == 9 || b == 10 || b == 13 || b == 44 { // whitespace or comma
                    index += 1
                } else {
                    break
                }
            }
        }

        mutating func nextFlag() -> Bool? {
            skipSeparators()
            guard index < bytes.count else { return nil }
            let b = bytes[index]
            if b == 48 { // '0'
                index += 1
                return false
            } else if b == 49 { // '1'
                index += 1
                return true
            }
            return nil
        }

        mutating func nextNumber() -> CGFloat? {
            skipSeparators()
            guard index < bytes.count else { return nil }
            let start = index

            if bytes[index] == 43 || bytes[index] == 45 { // + or -
                index += 1
            }

            var hasDigit = false
            var hasDot = false

            while index < bytes.count {
                let b = bytes[index]
                if b >= 48 && b <= 57 {
                    hasDigit = true
                    index += 1
                } else if b == 46 && !hasDot {
                    hasDot = true
                    index += 1
                } else {
                    break
                }
            }

            if !hasDigit {
                index = start
                return nil
            }

            if index < bytes.count && (bytes[index] == 101 || bytes[index] == 69) { // e or E
                let expStart = index
                index += 1
                if index < bytes.count && (bytes[index] == 43 || bytes[index] == 45) {
                    index += 1
                }
                var hasExpDigit = false
                while index < bytes.count && bytes[index] >= 48 && bytes[index] <= 57 {
                    hasExpDigit = true
                    index += 1
                }
                if !hasExpDigit {
                    index = expStart
                }
            }

            let str = String(bytes: bytes[start..<index], encoding: .utf8) ?? ""
            guard let val = Double(str) else { return nil }
            return CGFloat(val)
        }
    }
}
