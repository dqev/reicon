# Using Reicon with Blazor

The official Razor component library for Reicon (`Reicon.Blazor`) with **2,707+ Outline and Filled SVG icons**.

Compatible with **.NET 8** and **.NET 9** across Blazor Web App, Blazor Server, and Blazor WebAssembly. Zero third-party dependencies beyond `Microsoft.AspNetCore.Components.Web`.

## What you can accomplish
- Render any of 2,707+ icons using the `<ReiconIcon />` Razor component
- Switch between `ReiconWeight.Outline` and `ReiconWeight.Filled` (with automatic fallback for outline-only icons)
- Pass numeric or CSS length sizes (`24`, `"1.5rem"`), colors, classes, styles, and arbitrary HTML/ARIA attributes
- Query raw inner SVG markup programmatically via `ReiconIcons.Get(...)` and `ReiconIcons.AllNames`

---

## Installation

```bash
dotnet add package Reicon.Blazor
```

Add the namespace to your `_Imports.razor`:

```razor
@using Reicon.Blazor
```

---

## Basic Usage

```razor
@* Basic outline icon (default size: 24) *@
<ReiconIcon Name="home" />

@* Filled weight, custom size, color, and CSS class *@
<ReiconIcon Name="heart" Weight="ReiconWeight.Filled" Size="20" Color="#9B8AFB" Class="inline-block" />

@* CSS length sizes and PascalCase names work too *@
<ReiconIcon Name="AngleDown" Size="1.5rem" Style="vertical-align:middle" />

@* Unmatched HTML/ARIA attributes are forwarded to <svg> *@
<ReiconIcon Name="search3" aria-hidden="false" aria-label="Search" data-testid="search-icon" />
```

Logos and other outline-only icons automatically fall back to `ReiconWeight.Outline` when `ReiconWeight.Filled` is requested.

---

## Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `Name` | `string` | *(required)* | Icon name in kebab-case or PascalCase (case-insensitive). |
| `Weight` | `ReiconWeight` | `ReiconWeight.Outline` | `Outline` or `Filled`. |
| `Size` | `object?` | `"24"` | Numeric size or CSS length string (applied to `width` and `height`). |
| `Color` | `string?` | `null` | CSS color applied via inline `color:` style (sanitized against injection). |
| `Class` | `string?` | `null` | CSS class name(s) applied to the `<svg>` element. |
| `Style` | `string?` | `null` | Inline CSS style declarations merged with `Color`. |
| `AdditionalAttributes` | `Dictionary<string, object>?` | `null` | Captures and forwards unmatched HTML/SVG attributes. |

---

## Programmatic Lookup

Access raw SVG markup or enumerate all available icon names directly in C#:

```csharp
using Reicon.Blazor;

string? innerSvg = ReiconIcons.Get("home", ReiconWeight.Outline);
IReadOnlyList<string> allNames = ReiconIcons.AllNames; // 2,707 icons
```
