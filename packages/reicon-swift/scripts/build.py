#!/usr/bin/env python3
"""
build.py - Generates Swift/SwiftUI icon definitions from data/icon-data.json

Usage:
  python3 packages/reicon-swift/scripts/build.py
"""

import json
import math
import os
import re
import shutil
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
)
PKG_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(ROOT, "data", "icon-data.json")
OUT_DIR = os.path.join(PKG_DIR, "Sources", "Reicon", "Generated")

SWIFT_KEYWORDS = {
    "associatedtype", "class", "deinit", "enum", "extension", "fileprivate", "func",
    "import", "init", "inout", "internal", "let", "open", "operator", "private",
    "protocol", "public", "rethrows", "static", "struct", "subscript", "typealias",
    "var", "break", "case", "continue", "default", "defer", "do", "else", "fallthrough",
    "for", "guard", "if", "in", "repeat", "return", "switch", "where", "while", "as",
    "Any", "catch", "false", "is", "nil", "super", "self", "Self", "throw", "throws",
    "true", "try",
}

def strip_ns(tag: str) -> str:
    return tag.split("}", 1)[-1]

def to_camel(kebab: str) -> str:
    parts = [p for p in re.split(r"[^a-zA-Z0-9]+", kebab) if p]
    if not parts:
        return "icon"
    first = parts[0].lower()
    rest = [p[:1].upper() + p[1:] for p in parts[1:]]
    out = first + "".join(rest)
    if out[0].isdigit():
        out = "i" + out
    return out

def swift_ident(name: str) -> str:
    if name in SWIFT_KEYWORDS:
        return f"`{name}`"
    return name

def fmt(n: float) -> str:
    s = f"{n:.5f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s

def mat_mul(m1, m2):
    # (a, b, c, d, tx, ty) — SVG / CGAffineTransform column convention:
    # x' = a*x + c*y + tx, y' = b*x + d*y + ty
    a1, b1, c1, d1, tx1, ty1 = m1
    a2, b2, c2, d2, tx2, ty2 = m2
    return (
        a1 * a2 + c1 * b2,
        b1 * a2 + d1 * b2,
        a1 * c2 + c1 * d2,
        b1 * c2 + d1 * d2,
        a1 * tx2 + c1 * ty2 + tx1,
        b1 * tx2 + d1 * ty2 + ty1,
    )

def parse_transform(raw: str):
    m = (1.0, 0.0, 0.0, 1.0, 0.0, 0.0)
    if not raw:
        return m
    for op, args in re.findall(r"(\w+)\s*\(([^)]*)\)", raw):
        nums = [float(x) for x in re.split(r"[,\s]+", args.strip()) if x]
        if op == "translate":
            tx = nums[0] if nums else 0.0
            ty = nums[1] if len(nums) > 1 else 0.0
            m = mat_mul(m, (1.0, 0.0, 0.0, 1.0, tx, ty))
        elif op == "scale":
            sx = nums[0] if nums else 1.0
            sy = nums[1] if len(nums) > 1 else sx
            m = mat_mul(m, (sx, 0.0, 0.0, sy, 0.0, 0.0))
        elif op == "rotate":
            rad = math.radians(nums[0] if nums else 0.0)
            c, s = math.cos(rad), math.sin(rad)
            if len(nums) == 3:
                cx, cy = nums[1], nums[2]
                m = mat_mul(m, (1.0, 0.0, 0.0, 1.0, cx, cy))
                m = mat_mul(m, (c, s, -s, c, 0.0, 0.0))
                m = mat_mul(m, (1.0, 0.0, 0.0, 1.0, -cx, -cy))
            else:
                m = mat_mul(m, (c, s, -s, c, 0.0, 0.0))
    return m

def is_identity(m) -> bool:
    return (
        abs(m[0] - 1.0) < 1e-6 and abs(m[1]) < 1e-6 and
        abs(m[2]) < 1e-6 and abs(m[3] - 1.0) < 1e-6 and
        abs(m[4]) < 1e-6 and abs(m[5]) < 1e-6
    )

def shape_to_d(el) -> str:
    tag = strip_ns(el.tag)
    a = el.attrib
    if tag == "path":
        return a.get("d", "").strip()
    if tag == "rect":
        x = float(a.get("x", 0))
        y = float(a.get("y", 0))
        w = float(a.get("width", 0))
        h = float(a.get("height", 0))
        if w <= 0 or h <= 0:
            return ""
        rx = min(float(a.get("rx", a.get("ry", 0))), w / 2.0)
        ry = min(float(a.get("ry", a.get("rx", 0))), h / 2.0)
        if rx == 0 and ry == 0:
            return f"M{fmt(x)},{fmt(y)}H{fmt(x+w)}V{fmt(y+h)}H{fmt(x)}Z"
        x2, y2 = x + w, y + h
        return (
            f"M{fmt(x+rx)},{fmt(y)}"
            f"H{fmt(x2-rx)}Q{fmt(x2)},{fmt(y)} {fmt(x2)},{fmt(y+ry)}"
            f"V{fmt(y2-ry)}Q{fmt(x2)},{fmt(y2)} {fmt(x2-rx)},{fmt(y2)}"
            f"H{fmt(x+rx)}Q{fmt(x)},{fmt(y2)} {fmt(x)},{fmt(y2-ry)}"
            f"V{fmt(y+ry)}Q{fmt(x)},{fmt(y)} {fmt(x+rx)},{fmt(y)}Z"
        )
    if tag == "circle":
        cx = float(a.get("cx", 0))
        cy = float(a.get("cy", 0))
        r = float(a.get("r", 0))
        if r <= 0:
            return ""
        return (
            f"M{fmt(cx-r)},{fmt(cy)}"
            f"A{fmt(r)},{fmt(r)} 0 1 0 {fmt(cx+r)},{fmt(cy)}"
            f"A{fmt(r)},{fmt(r)} 0 1 0 {fmt(cx-r)},{fmt(cy)}Z"
        )
    if tag == "ellipse":
        cx = float(a.get("cx", 0))
        cy = float(a.get("cy", 0))
        rx = float(a.get("rx", 0))
        ry = float(a.get("ry", 0))
        if rx <= 0 or ry <= 0:
            return ""
        return (
            f"M{fmt(cx-rx)},{fmt(cy)}"
            f"A{fmt(rx)},{fmt(ry)} 0 1 0 {fmt(cx+rx)},{fmt(cy)}"
            f"A{fmt(rx)},{fmt(ry)} 0 1 0 {fmt(cx-rx)},{fmt(cy)}Z"
        )
    if tag == "line":
        return f"M{fmt(float(a.get('x1',0)))},{fmt(float(a.get('y1',0)))}L{fmt(float(a.get('x2',0)))},{fmt(float(a.get('y2',0)))}"
    if tag in ("polyline", "polygon"):
        nums = [float(x) for x in re.split(r"[,\s]+", a.get("points", "").strip()) if x]
        if len(nums) < 4:
            return ""
        parts = [f"M{fmt(nums[0])},{fmt(nums[1])}"]
        for i in range(2, len(nums) - 1, 2):
            parts.append(f"L{fmt(nums[i])},{fmt(nums[i+1])}")
        if tag == "polygon":
            parts.append("Z")
        return "".join(parts)
    return ""

def extract_layers(svg_code: str):
    if not svg_code:
        return []
    root = ET.fromstring(svg_code)
    layers = []

    def walk(el, state):
        tag = strip_ns(el.tag)
        if tag in ("defs", "clipPath", "mask", "title", "desc"):
            return
        a = el.attrib
        next_state = dict(state)
        if "fill" in a:
            next_state["fill"] = a["fill"]
        if "stroke" in a:
            next_state["stroke"] = a["stroke"]
        if "stroke-width" in a:
            next_state["stroke_width"] = float(a["stroke-width"])
        if "stroke-linecap" in a:
            next_state["line_cap"] = a["stroke-linecap"]
        if "stroke-linejoin" in a:
            next_state["line_join"] = a["stroke-linejoin"]
        if "stroke-miterlimit" in a:
            next_state["miter_limit"] = float(a["stroke-miterlimit"])
        if "fill-rule" in a:
            next_state["eo_fill"] = a["fill-rule"] == "evenodd"
        if "opacity" in a:
            next_state["opacity"] = state["opacity"] * float(a["opacity"])
        if "stroke-dasharray" in a:
            raw_dash = a["stroke-dasharray"].strip().lower()
            if raw_dash == "none" or not raw_dash:
                next_state["dash"] = []
            else:
                next_state["dash"] = [float(x) for x in re.split(r"[,\s]+", raw_dash) if x]
        if "transform" in a:
            next_state["transform"] = mat_mul(state["transform"], parse_transform(a["transform"]))

        if tag in ("svg", "g"):
            for child in el:
                walk(child, next_state)
            return

        d = shape_to_d(el)
        if not d:
            return

        fill_val = (next_state.get("fill") or "").strip().lower()
        stroke_val = (next_state.get("stroke") or "").strip().lower()
        has_stroke = bool(stroke_val and stroke_val != "none")
        has_fill = fill_val != "none"

        transform = None if is_identity(next_state["transform"]) else next_state["transform"]

        if has_fill:
            layers.append({
                "d": re.sub(r"\s+", " ", d).strip(),
                "is_stroke": False,
                "stroke_width": 1.5,
                "line_cap": "round",
                "line_join": "round",
                "miter_limit": 4.0,
                "eo_fill": bool(next_state.get("eo_fill", False)),
                "opacity": float(next_state.get("opacity", 1.0)),
                "dash": [],
                "transform": transform,
            })
        if has_stroke:
            layers.append({
                "d": re.sub(r"\s+", " ", d).strip(),
                "is_stroke": True,
                "stroke_width": float(next_state.get("stroke_width", 1.0)),
                "line_cap": next_state.get("line_cap", "butt"),
                "line_join": next_state.get("line_join", "miter"),
                "miter_limit": float(next_state.get("miter_limit", 4.0)),
                "eo_fill": False,
                "opacity": float(next_state.get("opacity", 1.0)),
                "dash": list(next_state.get("dash", [])),
                "transform": transform,
            })

    initial = {
        "fill": root.attrib.get("fill", "currentColor"),
        "stroke": root.attrib.get("stroke", "none"),
        "stroke_width": 1.0,
        "line_cap": "butt",
        "line_join": "miter",
        "miter_limit": 4.0,
        "eo_fill": False,
        "opacity": 1.0,
        "dash": [],
        "transform": (1.0, 0.0, 0.0, 1.0, 0.0, 0.0),
    }
    walk(root, initial)
    return layers

def swift_str(s: str) -> str:
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'

def format_layer(l: dict) -> str:
    args = [swift_str(l["d"])]
    if l["is_stroke"]:
        args.append("isStroke: true")
        if abs(l["stroke_width"] - 1.5) > 1e-4:
            args.append(f"strokeWidth: {fmt(l['stroke_width'])}")
        if l["line_cap"] != "round":
            cap = {"butt": ".butt", "square": ".square", "round": ".round"}.get(l["line_cap"], ".round")
            args.append(f"lineCap: {cap}")
        if l["line_join"] != "round":
            join = {"miter": ".miter", "bevel": ".bevel", "round": ".round"}.get(l["line_join"], ".round")
            args.append(f"lineJoin: {join}")
        if abs(l["miter_limit"] - 4.0) > 1e-4:
            args.append(f"miterLimit: {fmt(l['miter_limit'])}")
    if l["eo_fill"]:
        args.append("eoFill: true")
    if abs(l["opacity"] - 1.0) > 1e-4:
        args.append(f"opacity: {fmt(l['opacity'])}")
    if l["dash"]:
        dash_vals = ", ".join(fmt(x) for x in l["dash"])
        args.append(f"dash: [{dash_vals}]")
    if l["transform"] is not None:
        a, b, c, d, tx, ty = l["transform"]
        args.append(
            f"transform: CGAffineTransform(a: {fmt(a)}, b: {fmt(b)}, c: {fmt(c)}, d: {fmt(d)}, tx: {fmt(tx)}, ty: {fmt(ty)})"
        )
    return f"ReiconLayer({', '.join(args)})"

def main():
    print("Reading icon-data.json …")
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    icons = []
    seen_kebab = set()
    camel_lower_set = set()

    def collect(cat_key, raw_key, item, is_logo=False):
        kebab = raw_key
        if is_logo and kebab in seen_kebab:
            kebab = f"{kebab}-logo"
        if kebab in seen_kebab:
            return
        seen_kebab.add(kebab)

        camel = to_camel(kebab)
        if camel.lower() in camel_lower_set:
            camel = camel + to_camel(cat_key)[:1].upper() + to_camel(cat_key)[1:]
        camel_lower_set.add(camel.lower())

        weights = item.get("weights") or {}
        outline = extract_layers((weights.get("Outline") or {}).get("code", ""))
        filled = extract_layers((weights.get("Filled") or {}).get("code", ""))

        if outline or filled:
            icons.append({
                "kebab": kebab,
                "camel": camel,
                "category": cat_key,
                "outline": outline,
                "filled": filled,
            })

    icon_cats = (data.get("icons") or {}).get("categories") or {}
    for ck, cd in icon_cats.items():
        objs = cd.get("icons", cd) if isinstance(cd, dict) else {}
        if not isinstance(objs, dict):
            continue
        for ik, item in objs.items():
            collect(ck, ik, item, False)

    logos = (data.get("logos") or {}).get("logos") or {}
    for lk, logo in logos.items():
        collect("logos", logo.get("slug") or lk, logo, True)

    icons.sort(key=lambda x: x["camel"])
    print(f"Prepared {len(icons)} Swift icons")

    shutil.rmtree(OUT_DIR, ignore_errors=True)
    os.makedirs(OUT_DIR, exist_ok=True)

    # Shard generated files into chunks of ~220 icons for fast parallel Swift compilation
    chunk_size = 220
    for idx in range(0, len(icons), chunk_size):
        chunk = icons[idx:idx + chunk_size]
        part_num = idx // chunk_size + 1
        lines = [
            "// Auto-generated by scripts/build.py – do not edit",
            "import CoreGraphics",
            "",
            "extension Reicon {",
        ]
        for ic in chunk:
            o_str = ", ".join(format_layer(l) for l in ic["outline"])
            f_str = ", ".join(format_layer(l) for l in ic["filled"])
            ident = swift_ident(ic["camel"])
            lines.append(
                f'    public static let {ident} = ReiconIconData(name: {swift_str(ic["kebab"])}, category: {swift_str(ic["category"])}, outline: [{o_str}], filled: [{f_str}])'
            )
        lines.append("}")
        lines.append("")
        with open(os.path.join(OUT_DIR, f"IconsPart{part_num:02d}.swift"), "w", encoding="utf-8") as f:
            f.write("\n".join(lines))

    # All-icons registry for lookup by kebab name & full test coverage
    reg_lines = [
        "// Auto-generated by scripts/build.py – do not edit",
        "extension Reicon {",
        "    public static let allIcons: [ReiconIconData] = [",
    ]
    for ic in icons:
        reg_lines.append(f"        {swift_ident(ic['camel'])},")
    reg_lines.append("    ]")
    reg_lines.append("")
    reg_lines.append("    private static let byName: [String: ReiconIconData] = Dictionary(uniqueKeysWithValues: allIcons.map { ($0.name, $0) })")
    reg_lines.append("")
    reg_lines.append("    public static func named(_ name: String) -> ReiconIconData? {")
    reg_lines.append("        byName[name]")
    reg_lines.append("    }")
    reg_lines.append("}")
    reg_lines.append("")
    with open(os.path.join(OUT_DIR, "AllIcons.swift"), "w", encoding="utf-8") as f:
        f.write("\n".join(reg_lines))

    readme = f"""<div align="center">

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Swift" width="200" />

### Official Reicon package for Swift & SwiftUI - {len(icons)}+ open-source icons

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

struct ExampleView: View {{
    var body: some View {{
        HStack(spacing: 16) {{
            ReiconIcon(Reicon.home, size: 24, weight: .outline, color: .accentColor)
            Reicon.search3.view(size: 24, weight: .filled)
            ReiconShape(icon: Reicon.heart, weight: .filled)
                .fill(.pink)
                .frame(width: 24, height: 24)
        }}
    }}
}}
```

## Lookup by Name

```swift
if let icon = Reicon.named("home") {{
    icon.view(size: 24, weight: .outline)
}}
```

## License

MIT License - free for personal and commercial use.
"""
    with open(os.path.join(PKG_DIR, "README.md"), "w", encoding="utf-8") as f:
        f.write(readme)

    print(f"Generated {(len(icons) + chunk_size - 1) // chunk_size} icon shards + AllIcons.swift in {OUT_DIR}")

if __name__ == "__main__":
    main()
