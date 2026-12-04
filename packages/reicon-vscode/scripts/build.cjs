#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', '..', '..', 'data', 'icon-data.json');
const TEMPLATE_HTML_PATH = path.join(__dirname, '..', 'src', 'ui.html');
const OUTPUT_HTML_PATH = path.join(__dirname, '..', 'dist', 'ui.html');
const LOGO_PATH = path.join(__dirname, '..', '..', '..', 'public', 'logo', 'logo-128x128.png');

console.log('Compiling Reicon VS Code icons database and inlining into ui.html...');

try {
  if (!fs.existsSync(DATA_PATH)) {
    throw new Error(`Data file not found at ${DATA_PATH}`);
  }
  if (!fs.existsSync(TEMPLATE_HTML_PATH)) {
    throw new Error(`Template HTML file not found at ${TEMPLATE_HTML_PATH}`);
  }

  const rawData = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
  const compactData = {};
  const categoriesList = [];
  const seenKebab = new Set();

  const iconCats = rawData.icons?.categories || rawData.categories || {};
  for (const [catKey, catData] of Object.entries(iconCats)) {
    categoriesList.push({
      id: catKey,
      name: (catData && catData.name) || catKey.charAt(0).toUpperCase() + catKey.slice(1)
    });

    const iconsObj = catData && typeof catData === 'object' && catData.icons ? catData.icons : catData;
    if (!iconsObj || typeof iconsObj !== 'object') continue;

    for (const [iconKey, icon] of Object.entries(iconsObj)) {
      if (seenKebab.has(iconKey)) continue;
      seenKebab.add(iconKey);

      const weights = {};
      if (icon.weights) {
        if (icon.weights.Outline && icon.weights.Outline.code) {
          weights.Outline = icon.weights.Outline.code.replace(/\s+/g, ' ').replace(/> </g, '><').trim();
        }
        if (icon.weights.Filled && icon.weights.Filled.code) {
          weights.Filled = icon.weights.Filled.code.replace(/\s+/g, ' ').replace(/> </g, '><').trim();
        }
      }

      if (Object.keys(weights).length > 0) {
        const entry = {
          category: catKey,
          weights: weights
        };
        if (icon.description && icon.description.length > 0) {
          entry.description = icon.description;
        }
        compactData[iconKey] = entry;
      }
    }
  }

  const logosObj = rawData.logos?.logos || {};
  const logoEntries = Object.entries(logosObj);
  if (logoEntries.length > 0) {
    categoriesList.push({ id: 'logos', name: 'Logos' });
    for (const [logoKey, logo] of logoEntries) {
      let kebab = logo?.slug || logoKey;
      if (seenKebab.has(kebab)) kebab = `${kebab}-logo`;
      if (seenKebab.has(kebab)) continue;
      seenKebab.add(kebab);

      const weights = {};
      if (logo?.weights?.Outline?.code) {
        weights.Outline = logo.weights.Outline.code.replace(/\s+/g, ' ').replace(/> </g, '><').trim();
      }
      if (logo?.weights?.Filled?.code) {
        weights.Filled = logo.weights.Filled.code.replace(/\s+/g, ' ').replace(/> </g, '><').trim();
      }

      if (Object.keys(weights).length > 0) {
        const desc = Array.isArray(logo.description) ? [...logo.description] : [];
        if (logo.name) desc.push(String(logo.name).toLowerCase());
        desc.push('logo', 'brand');
        compactData[kebab] = {
          category: 'logos',
          weights: weights,
          description: [...new Set(desc)]
        };
      }
    }
  }

  // Load logo as base64
  let logoBase64 = '';
  if (fs.existsSync(LOGO_PATH)) {
    const logoBuffer = fs.readFileSync(LOGO_PATH);
    logoBase64 = `data:image/png;base64,${logoBuffer.toString('base64')}`;
  }

  // Create inline script
  const inlineScript = `<script>window.REICON_DATA=${JSON.stringify(compactData)};window.REICON_CATEGORIES=${JSON.stringify(categoriesList)};</script>`;

  // Read template HTML
  let templateContent = fs.readFileSync(TEMPLATE_HTML_PATH, 'utf-8');
  templateContent = templateContent.replace(/__REICON_LOGO_BASE64__/g, logoBase64);

  if (templateContent.includes('<!-- INJECT_ICONS_DATA -->')) {
    templateContent = templateContent.replace('<!-- INJECT_ICONS_DATA -->', inlineScript);
  } else {
    templateContent = templateContent.replace('</head>', `${inlineScript}\n</head>`);
  }

  const outputDir = path.dirname(OUTPUT_HTML_PATH);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(OUTPUT_HTML_PATH, templateContent, 'utf-8');
  console.log(`Successfully compiled ${Object.keys(compactData).length} icons into ${OUTPUT_HTML_PATH}`);

} catch (error) {
  console.error('Error compiling VS Code extension UI:', error);
  process.exit(1);
}
