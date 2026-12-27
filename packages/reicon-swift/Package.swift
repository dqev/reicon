// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "Reicon",
    platforms: [
        .iOS(.v15),
        .macOS(.v12),
        .tvOS(.v15),
        .watchOS(.v8),
    ],
    products: [
        .library(
            name: "Reicon",
            targets: ["Reicon"]
        ),
    ],
    targets: [
        .target(
            name: "Reicon",
            path: "Sources/Reicon"
        ),
        .testTarget(
            name: "ReiconTests",
            dependencies: ["Reicon"],
            path: "Tests/ReiconTests"
        ),
    ]
)
