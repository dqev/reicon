# Using Reicon with Ruby on Rails

The official Ruby on Rails helper gem for Reicon (`reicon-rails`). Render **2,707+ Outline and Filled icons** (5,334 SVGs) with zero runtime dependencies beyond `railties >= 6.1`.

Requires Ruby >= 2.6.0.

## What you can accomplish
- Render any Reicon SVG in ERB views using the `reicon` helper
- Switch between `:outline` (default) and `:filled` weights (or strings `'Outline'` / `'Filled'`)
- Pass `size`, `color`, `stroke_width`, `class`, `style`, and nested `data:` / `aria:` hashes
- Automatic inclusion into `ActionView::Base` via the Rails engine
- Also works standalone in plain Ruby by requiring `reicon/rails/helper`

---

## Installation

Add `reicon-rails` to your `Gemfile`:

```ruby
gem "reicon-rails"
```

Then run:

```bash
bundle install
```

The Rails engine automatically includes `Reicon::Rails::Helper` into `ActionView::Base`.

---

## Basic Usage

```erb
<%# Outline (default) %>
<%= reicon("home") %>

<%# Filled variant (falls back to outline if unavailable) %>
<%= reicon("heart", weight: :filled, size: 20, color: "#9B8AFB", class: "inline-block") %>

<%# Custom stroke width, style, and data/aria attributes %>
<%= reicon("arrow", stroke_width: 2, class: "text-zinc-500", style: "margin-right:4px;", data: { testid: "arrow-icon" }) %>

<%# String weights are also supported %>
<%= reicon("home", weight: "Filled", size: 32) %>
```

---

## Helper Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `name` | `String \| Symbol` | required | Kebab-case icon name (for example `"home"`, `"shield-check"`) |
| `weight` | `Symbol \| String` | `:outline` | `:outline` or `:filled` (case-insensitive; falls back to outline) |
| `size` | `Integer \| String` | `24` | Sets both `width` and `height` attributes on `<svg>` |
| `color` | `String \| nil` | `nil` | Prepends `color:<value>;` to the inline `style` attribute |
| `stroke_width` | `Numeric \| String \| nil` | `nil` | Overrides `stroke-width` on the SVG element and child shapes |
| `**attrs` | `Hash` | `{}` | Extra HTML/SVG attributes (`class`, `style`, nested `data:` and `aria:` hashes) |

By default, rendered SVGs include `viewBox="0 0 24 24"`, `fill="none"`, `class="reicon"`, and `aria-hidden="true"`. Custom `class` values are appended alongside `reicon`.

---

## Standalone Ruby Usage

Use the helper outside Rails in plain Ruby scripts or templates:

```ruby
require "reicon/rails/helper"

class MyView
  include Reicon::Rails::Helper
end

MyView.new.reicon("home", size: 20, class: "icon")
```

---

## Security Guarantees

- Icon names containing path traversal sequences (`..`) or separators (`/`, `\`, null bytes) are rejected and return an empty string.
- Names are sanitized to `[a-zA-Z0-9-]` and resolved paths are verified to stay within `lib/reicon/rails/svg/`.
- All HTML attribute values are escaped with `ERB::Util.html_escape`.
- Regex replacements use block form to prevent backreference injection.
