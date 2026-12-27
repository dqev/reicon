<div align="center">

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Blazor" width="200" />

### Official Reicon Razor components for Blazor - 2,707+ Outline & Filled icons

</div>

Compatible with **.NET 8** and **.NET 9** across Blazor Web App, Blazor Server, and Blazor WebAssembly. Zero third-party dependencies beyond `Microsoft.AspNetCore.Components.Web`.

## Installation

```bash
dotnet add package Reicon.Blazor
```

Add the namespace to your `_Imports.razor`:

```razor
@using Reicon.Blazor
```

## Usage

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

## Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `Name` | `string` | *(required)* | Icon name in kebab-case or PascalCase (case-insensitive). |
| `Weight` | `ReiconWeight` | `ReiconWeight.Outline` | `Outline` or `Filled`. |
| `Size` | `object?` | `"24"` | Numeric size or CSS length string (applied to `width` and `height`). |
| `Color` | `string?` | `null` | CSS color applied via inline `color:` style (sanitized against injection). |
| `Class` | `string?` | `null` | CSS class name(s) applied to the `<svg>` element. |
| `Style` | `string?` | `null` | Inline CSS style declarations merged with `Color`. |
| `AdditionalAttributes` | `Dictionary<string, object>?` | `null` | Captures and forwards unmatched HTML/SVG attributes. |

## Programmatic Lookup

```csharp
using Reicon.Blazor;

string? innerSvg = ReiconIcons.Get("home", ReiconWeight.Outline);
IReadOnlyList<string> allNames = ReiconIcons.AllNames; // 2,707 icons
```

## Building from Source

```bash
# Regenerate C# icon shards from data/icon-data.json
node scripts/build.cjs

# Run static verification & XML validation
node test/verify.mjs

# Build & pack NuGet package (requires .NET 8 SDK)
dotnet build Reicon.Blazor.csproj -c Release
dotnet pack Reicon.Blazor.csproj -c Release
```

## License

MIT License - free for personal and commercial use.
