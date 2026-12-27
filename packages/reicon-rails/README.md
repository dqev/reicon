<div align="center">

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Rails" width="200" />

### Official Reicon helper for Ruby on Rails - 2707+ Outline & Filled icons (5334 SVGs)

</div>

## Installation

Add this line to your application's `Gemfile`:

```ruby
gem "reicon-rails"
```

And then execute:

```bash
bundle install
```

The Rails engine automatically includes `Reicon::Rails::Helper` into `ActionView::Base`.
The helper also works standalone in plain Ruby by requiring `reicon/rails/helper`.

## Usage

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

## Standalone Ruby Usage

```ruby
require "reicon/rails/helper"

class MyView
  include Reicon::Rails::Helper
end

MyView.new.reicon("home", size: 20, class: "icon")
```

## Development & Packaging

In this monorepo, generated SVGs under `lib/reicon/rails/svg/` are gitignored.
When preparing the standalone gem release repository, run the build script and **commit `lib/reicon/rails/svg/`**:

```bash
node packages/reicon-rails/scripts/build.cjs
ruby test/verify.rb
node test/verify_svgs.mjs
gem build reicon-rails.gemspec
```

## Security

- Icon names containing path traversal sequences or separators are rejected.
- Names are sanitized to `[a-zA-Z0-9-]` and resolved paths are verified to stay within `lib/reicon/rails/svg/`.
- All HTML attribute values are escaped with `ERB::Util.html_escape`.
- Regex replacements use block form to prevent backreference injection.

## License

MIT License - free for personal and commercial use.
