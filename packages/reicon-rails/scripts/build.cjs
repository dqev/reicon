#!/usr/bin/env node
/**
 * build.cjs - Generates Rails SVG assets and README from data/icon-data.json
 *
 * Usage: node packages/reicon-rails/scripts/build.cjs
 */

const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', '..', '..', 'data', 'icon-data.json');
const PKG_DIR = path.join(__dirname, '..');
const SVG_DIR = path.join(PKG_DIR, 'lib', 'reicon', 'rails', 'svg');

function normalizeSvg(code) {
  if (!code) return '';
  const openMatch = code.match(/^<svg([^>]*)>/i);
  const fillMatch = openMatch && openMatch[1].match(/\bfill="([^"]+)"/i);
  const outerFill = fillMatch ? fillMatch[1].trim() : null;
  let inner = code.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
  if (outerFill && outerFill.toLowerCase() !== 'none') {
    inner = `<g fill="${outerFill}">${inner}</g>`;
  }
  inner = inner.replace(/fill="white"/gi, 'fill="currentColor"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">${inner.replace(/\s*\n\s*/g, ' ')}</svg>\n`;
}

console.log('Reading icon-data.json …');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));

fs.rmSync(SVG_DIR, { recursive: true, force: true });
fs.mkdirSync(SVG_DIR, { recursive: true });

let count = 0;
let filesWritten = 0;
const seen = new Set();

function collect(rawKey, item, isLogo = false) {
  let name = rawKey;
  if (isLogo && seen.has(name)) name = `${name}-logo`;
  if (seen.has(name)) return;
  seen.add(name);

  const weights = item.weights || {};
  const oSvg = normalizeSvg(weights.Outline?.code || '');
  const fSvg = normalizeSvg(weights.Filled?.code || '');
  if (!oSvg && !fSvg) return;

  count += 1;
  if (oSvg) {
    fs.writeFileSync(path.join(SVG_DIR, `${name}.svg`), oSvg);
    filesWritten += 1;
  }
  if (fSvg) {
    fs.writeFileSync(path.join(SVG_DIR, `${name}-filled.svg`), fSvg);
    filesWritten += 1;
  }
}

const iconCats = data.icons?.categories || data.categories || {};
for (const catData of Object.values(iconCats)) {
  const iconsObj = catData && typeof catData === 'object' && catData.icons ? catData.icons : catData;
  if (!iconsObj || typeof iconsObj !== 'object') continue;
  for (const [k, item] of Object.entries(iconsObj)) {
    collect(k, item, false);
  }
}
const logosObj = data.logos?.logos || {};
for (const [k, logo] of Object.entries(logosObj)) {
  collect(logo?.slug || k, logo, true);
}

const readme = `<div align="center">

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Rails" width="200" />

### Official Reicon helper for Ruby on Rails - ${count}+ Outline & Filled icons (${filesWritten} SVGs)

</div>

## Installation

Add this line to your application's \`Gemfile\`:

\`\`\`ruby
gem "reicon-rails"
\`\`\`

And then execute:

\`\`\`bash
bundle install
\`\`\`

The Rails engine automatically includes \`Reicon::Rails::Helper\` into \`ActionView::Base\`.
The helper also works standalone in plain Ruby by requiring \`reicon/rails/helper\`.

## Usage

\`\`\`erb
<%# Outline (default) %>
<%= reicon("home") %>

<%# Filled variant (falls back to outline if unavailable) %>
<%= reicon("heart", weight: :filled, size: 20, color: "#9B8AFB", class: "inline-block") %>

<%# Custom stroke width, style, and data/aria attributes %>
<%= reicon("arrow", stroke_width: 2, class: "text-zinc-500", style: "margin-right:4px;", data: { testid: "arrow-icon" }) %>

<%# String weights are also supported %>
<%= reicon("home", weight: "Filled", size: 32) %>
\`\`\`

## Standalone Ruby Usage

\`\`\`ruby
require "reicon/rails/helper"

class MyView
  include Reicon::Rails::Helper
end

MyView.new.reicon("home", size: 20, class: "icon")
\`\`\`

## Development & Packaging

In this monorepo, generated SVGs under \`lib/reicon/rails/svg/\` are gitignored.
When preparing the standalone gem release repository, run the build script and **commit \`lib/reicon/rails/svg/\`**:

\`\`\`bash
node packages/reicon-rails/scripts/build.cjs
ruby test/verify.rb
node test/verify_svgs.mjs
gem build reicon-rails.gemspec
\`\`\`

## Security

- Icon names containing path traversal sequences or separators are rejected.
- Names are sanitized to \`[a-zA-Z0-9-]\` and resolved paths are verified to stay within \`lib/reicon/rails/svg/\`.
- All HTML attribute values are escaped with \`ERB::Util.html_escape\`.
- Regex replacements use block form to prevent backreference injection.

## License

MIT License - free for personal and commercial use.
`;

fs.writeFileSync(path.join(PKG_DIR, 'README.md'), readme);

console.log(`Done! Generated ${count} icons (${filesWritten} SVG files) and README.md in ${PKG_DIR}`);
