import XCTest
@testable import Reicon
import SwiftUI

final class ReiconTests: XCTestCase {
    func testAllIconsPresentAndParseCleanly() {
        XCTAssertGreaterThan(Reicon.allIcons.count, 2600, "Expected 2600+ Reicon icons")

        var emptyLayers = [String]()
        var nonFinite = [String]()

        for icon in Reicon.allIcons {
            for weight in ReiconWeight.allCases {
                let layers = icon.layers(for: weight)
                XCTAssertFalse(layers.isEmpty, "\(icon.name) (\(weight.rawValue)) has no layers")

                for (i, layer) in layers.enumerated() {
                    let p = layer.path()
                    let rect = p.boundingRect
                    let hasExtent = layer.isStroke
                        ? (!rect.isNull && (rect.size.width > 0 || rect.size.height > 0))
                        : (!rect.isNull && !rect.isEmpty)
                    if !hasExtent {
                        emptyLayers.append("\(icon.name).\(weight.rawValue)[\(i)]")
                    }
                    if !rect.origin.x.isFinite || !rect.origin.y.isFinite || !rect.size.width.isFinite || !rect.size.height.isFinite {
                        nonFinite.append("\(icon.name).\(weight.rawValue)[\(i)]")
                    }
                }
            }
        }

        XCTAssertTrue(nonFinite.isEmpty, "Non-finite bounding rects: \(nonFinite.prefix(10))")
        XCTAssertTrue(emptyLayers.isEmpty, "Unexpected empty layers (\(emptyLayers.count)): \(emptyLayers.prefix(10))")
    }

    func testNamedLookup() {
        XCTAssertNotNil(Reicon.named("home"))
        XCTAssertNotNil(Reicon.named("search3"))
        XCTAssertNotNil(Reicon.named("heart"))
        XCTAssertNil(Reicon.named("definitely-does-not-exist-icon"))
    }

    func testLogoTransformProducesValidBounds() {
        guard let amazon = Reicon.named("amazon") else {
            return XCTFail("Expected amazon logo in dataset")
        }
        let shape = ReiconShape(icon: amazon, weight: .outline)
        let path = shape.path(in: CGRect(x: 0, y: 0, width: 24, height: 24))
        let bounds = path.boundingRect
        XCTAssertGreaterThan(bounds.width, 10)
        XCTAssertGreaterThan(bounds.height, 4)
        XCTAssertLessThanOrEqual(bounds.maxX, 25)
        XCTAssertLessThanOrEqual(bounds.maxY, 25)
    }

    func testArcPathParser() {
        let circle = SVGPathParser.parse("M2,12A10,10 0 1 0 22,12A10,10 0 1 0 2,12Z")
        let bounds = circle.boundingRect
        XCTAssertEqual(bounds.minX, 2, accuracy: 0.2)
        XCTAssertEqual(bounds.maxX, 22, accuracy: 0.2)
        XCTAssertEqual(bounds.minY, 2, accuracy: 0.2)
        XCTAssertEqual(bounds.maxY, 22, accuracy: 0.2)
    }

    func testSwiftUIViewInitialization() {
        let view = Reicon.home.view(size: 24, weight: .filled, color: .blue)
        XCTAssertEqual(view.size, 24)
        XCTAssertEqual(view.weight, .filled)
    }

    func testStrokeDasharrayAndDefaultsPreserved() {
        let refresh = Reicon.named("refresh3")
        XCTAssertNotNil(refresh)
        XCTAssertTrue(refresh?.outline.contains(where: { $0.dash == [3, 3] }) == true)

        let ticketAlt = Reicon.named("ticket-alt")
        XCTAssertNotNil(ticketAlt)
        XCTAssertTrue(ticketAlt?.outline.contains(where: { $0.dash == [5, 5] }) == true)

        let magicpen = Reicon.named("magicpen")
        XCTAssertTrue(magicpen?.outline.contains(where: { abs($0.strokeWidth - 1.0) < 0.001 }) == true)

        let courthouse = Reicon.named("courthouse")
        XCTAssertTrue(courthouse?.outline.contains(where: { $0.lineCap == .butt }) == true)
    }

    func testPathParserEdgeCases() {
        // Implicit repeats, packed numbers, scientific notation, and packed arc flags
        let implicit = SVGPathParser.parse("M0,0 10-2 .5.5 h1e1 v5 c1 0 2 1 3 1 1 0 2-1 3-1 s1 1 2 1 q1-1 2 0 t2 0")
        let b1 = implicit.boundingRect
        XCTAssertFalse(b1.isNull)
        XCTAssertGreaterThan(b1.width, 10)
        XCTAssertTrue(b1.maxX.isFinite && b1.maxY.isFinite)

        let packedArc = SVGPathParser.parse("M2,12a10,10 0 0120,0 10,10 0 01-20,0z")
        let b2 = packedArc.boundingRect
        XCTAssertEqual(b2.minX, 2, accuracy: 0.2)
        XCTAssertEqual(b2.maxX, 22, accuracy: 0.2)
        XCTAssertEqual(b2.minY, 2, accuracy: 0.2)
        XCTAssertEqual(b2.maxY, 22, accuracy: 0.2)

        if let win = Reicon.named("window-chart-line") {
            let wb = ReiconShape(icon: win, weight: .outline).path(in: CGRect(x: 0, y: 0, width: 24, height: 24)).boundingRect
            XCTAssertGreaterThan(wb.minX, 1)
            XCTAssertLessThan(wb.maxX, 23)
            XCTAssertGreaterThan(wb.minY, 2)
            XCTAssertLessThan(wb.maxY, 22)
        } else {
            XCTFail("Expected window-chart-line icon")
        }
    }
}
