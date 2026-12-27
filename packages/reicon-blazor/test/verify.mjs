import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PKG_DIR = path.join(import.meta.dirname, '..');
const DATA_PATH = path.join(PKG_DIR, '..', '..', 'data', 'icon-data.json');
const GENERATED_DIR = path.join(PKG_DIR, 'Generated');

/**
 * Computes expected icon counts directly from data/icon-data.json using the
 * same deduplication rule as build.cjs.
 */
function loadExpectedStats() {
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
  const seen = new Set();
  let outline = 0;
  let filled = 0;
  let icons = 0;

  function collect(rawKey, item, isLogo = false) {
    if (!item || typeof item !== 'object') return;
    let name = rawKey;
    if (isLogo && seen.has(name)) name = `${name}-logo`;
    if (seen.has(name)) return;
    seen.add(name);

    const w = item.weights || {};
    const hasO = Boolean(w.Outline?.code);
    const hasF = Boolean(w.Filled?.code);
    if (!hasO && !hasF) return;

    icons += 1;
    if (hasO) outline += 1;
    if (hasF) filled += 1;
  }

  const iconCats = data.icons?.categories || data.categories || {};
  for (const catData of Object.values(iconCats)) {
    const iconsObj = catData && typeof catData === 'object' && catData.icons ? catData.icons : catData;
    if (!iconsObj || typeof iconsObj !== 'object') continue;
    for (const [k, item] of Object.entries(iconsObj)) collect(k, item, false);
  }
  const logosObj = data.logos?.logos || {};
  for (const [k, logo] of Object.entries(logosObj)) collect(logo?.slug || k, logo, true);

  return { icons, outline, filled, total: outline + filled };
}

/**
 * Lexer-aware C# brace and string/verbatim-string validator.
 * Rejects unbalanced braces, unterminated strings/comments, and bad quotes.
 */
function validateCSharpSyntax(src, fileLabel) {
  let i = 0;
  let braceDepth = 0;
  let parenDepth = 0;
  const len = src.length;

  while (i < len) {
    const ch = src[i];
    const next = src[i + 1];

    // Line comment
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && src[i] !== '\n') i += 1;
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      i += 2;
      const closeIdx = src.indexOf('*/', i);
      assert.notEqual(closeIdx, -1, `Unterminated block comment in ${fileLabel}`);
      i = closeIdx + 2;
      continue;
    }

    // Verbatim string literal @"..." (also handles $@"..." / @$"...")
    if (ch === '@' && next === '"') {
      i += 2;
      let closed = false;
      while (i < len) {
        if (src[i] === '"') {
          if (src[i + 1] === '"') {
            i += 2;
            continue;
          }
          i += 1;
          closed = true;
          break;
        }
        i += 1;
      }
      assert.ok(closed, `Unterminated verbatim string literal in ${fileLabel}`);
      continue;
    }

    // Regular or interpolated string literal
    if (ch === '"') {
      i += 1;
      let closed = false;
      while (i < len) {
        if (src[i] === '\\') {
          assert.ok(i + 1 < len, `Dangling backslash escape in ${fileLabel}`);
          i += 2;
          continue;
        }
        if (src[i] === '\n') {
          assert.fail(`Unescaped newline inside regular string literal in ${fileLabel} at offset ${i}`);
        }
        if (src[i] === '"') {
          i += 1;
          closed = true;
          break;
        }
        i += 1;
      }
      assert.ok(closed, `Unterminated string literal in ${fileLabel}`);
      continue;
    }

    // Character literal
    if (ch === "'") {
      i += 1;
      if (src[i] === '\\') {
        i += 2;
      } else {
        i += 1;
      }
      assert.equal(src[i], "'", `Invalid or unterminated char literal in ${fileLabel} at offset ${i}`);
      i += 1;
      continue;
    }

    if (ch === '{') braceDepth += 1;
    else if (ch === '}') {
      braceDepth -= 1;
      assert.ok(braceDepth >= 0, `Unexpected closing brace '}' in ${fileLabel} at offset ${i}`);
    } else if (ch === '(') parenDepth += 1;
    else if (ch === ')') {
      parenDepth -= 1;
      assert.ok(parenDepth >= 0, `Unexpected closing paren ')' in ${fileLabel} at offset ${i}`);
    }

    i += 1;
  }

  assert.equal(braceDepth, 0, `Unbalanced braces (depth ${braceDepth}) in ${fileLabel}`);
  assert.equal(parenDepth, 0, `Unbalanced parentheses (depth ${parenDepth}) in ${fileLabel}`);
}

/**
 * Extracts all Outline.Add / Filled.Add entries from a generated shard file
 * and decodes C# verbatim string literals (`""` -> `"`).
 */
function parseShardEntries(src, fileLabel) {
  const entries = [];
  const lineRe = /^\s*(Outline|Filled)\.Add\("((?:[^"\\]|\\.)*)",\s*@"((?:[^"]|"")*)"\);$/gm;
  let match;
  let matchedLines = 0;

  while ((match = lineRe.exec(src)) !== null) {
    matchedLines += 1;
    const dict = match[1];
    const key = match[2].replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    const inner = match[3].replace(/""/g, '"');
    entries.push({ dict, key, inner });
  }

  const totalAddCalls = (src.match(/\b(?:Outline|Filled)\.Add\(/g) || []).length;
  assert.equal(
    matchedLines,
    totalAddCalls,
    `Failed to parse all .Add(...) calls in ${fileLabel} (parsed ${matchedLines} of ${totalAddCalls})`,
  );

  return entries;
}

// 1. Validate Reicon.Blazor.csproj XML + NuGet metadata via Python ElementTree
const csprojPath = path.join(PKG_DIR, 'Reicon.Blazor.csproj');
assert.ok(fs.existsSync(csprojPath), 'Missing Reicon.Blazor.csproj');

const csprojPy = `
import sys, xml.etree.ElementTree as ET
tree = ET.parse(sys.argv[1])
root = tree.getroot()
assert root.tag == 'Project', f'Unexpected root tag: {root.tag}'
assert root.attrib.get('Sdk') == 'Microsoft.NET.Sdk.Razor', f'Wrong Sdk: {root.attrib.get("Sdk")}'

def text(tag):
    el = root.find(f'.//{tag}')
    assert el is not None and (el.text or '').strip(), f'Missing <{tag}>'
    return el.text.strip()

expected = {
    'TargetFramework': 'net8.0',
    'Nullable': 'enable',
    'PackageId': 'Reicon.Blazor',
    'Version': '1.0.0',
    'Authors': 'Dev Chauhan',
    'PackageLicenseExpression': 'MIT',
    'PackageReadmeFile': 'README.md',
    'PackageProjectUrl': 'https://reicon.dev',
    'RepositoryUrl': 'https://github.com/dqev/reicon-blazor',
}
for k, v in expected.items():
    actual = text(k)
    assert actual == v, f'Expected <{k}>{v}</{k}>, got {actual}'

pkg_refs = root.findall('.//PackageReference')
assert len(pkg_refs) == 1, f'Expected exactly 1 PackageReference, got {len(pkg_refs)}'
assert pkg_refs[0].attrib.get('Include') == 'Microsoft.AspNetCore.Components.Web', 'Wrong PackageReference'
assert pkg_refs[0].attrib.get('Version', '').startswith('8.'), 'PackageReference should target .NET 8'

packed_readme = [
    el for el in root.findall('.//None')
    if el.attrib.get('Include') == 'README.md' and el.attrib.get('Pack') == 'true'
]
assert len(packed_readme) == 1, 'README.md must be included with Pack="true"'
print('OK')
`;
execFileSync('python3', ['-c', csprojPy, csprojPath], { stdio: 'inherit' });

// 2. Validate _Imports.razor
const importsPath = path.join(PKG_DIR, '_Imports.razor');
const importsSrc = fs.readFileSync(importsPath, 'utf-8');
assert.ok(importsSrc.includes('@using Microsoft.AspNetCore.Components'), '_Imports.razor missing Components using');
assert.ok(importsSrc.includes('@using Microsoft.AspNetCore.Components.Web'), '_Imports.razor missing Components.Web using');

// 3. Validate ReiconWeight.cs
const weightPath = path.join(PKG_DIR, 'ReiconWeight.cs');
const weightSrc = fs.readFileSync(weightPath, 'utf-8');
validateCSharpSyntax(weightSrc, 'ReiconWeight.cs');
assert.ok(weightSrc.includes('namespace Reicon.Blazor;'), 'ReiconWeight.cs missing namespace Reicon.Blazor');
assert.ok(weightSrc.includes('public enum ReiconWeight'), 'ReiconWeight.cs missing enum declaration');
assert.ok(/\bOutline\b/.test(weightSrc) && /\bFilled\b/.test(weightSrc), 'ReiconWeight.cs must declare Outline and Filled');

// 4. Validate ReiconIcon.razor
const razorPath = path.join(PKG_DIR, 'ReiconIcon.razor');
const razorSrc = fs.readFileSync(razorPath, 'utf-8');
assert.ok(razorSrc.includes('xmlns="http://www.w3.org/2000/svg"'), 'ReiconIcon.razor missing xmlns');
assert.ok(razorSrc.includes('viewBox="0 0 24 24"'), 'ReiconIcon.razor missing viewBox');
assert.ok(razorSrc.includes('fill="none"'), 'ReiconIcon.razor missing fill="none"');
assert.ok(razorSrc.includes('aria-hidden="true"'), 'ReiconIcon.razor missing aria-hidden="true"');
assert.ok(razorSrc.includes('ReiconIcons.Get(Name, Weight)'), 'ReiconIcon.razor must call ReiconIcons.Get(Name, Weight)');
assert.ok(razorSrc.includes('(MarkupString)'), 'ReiconIcon.razor must render MarkupString');
assert.ok(razorSrc.includes('CaptureUnmatchedValues = true'), 'ReiconIcon.razor missing CaptureUnmatchedValues = true');
assert.ok(razorSrc.includes('Dictionary<string, object>? AdditionalAttributes'), 'ReiconIcon.razor missing AdditionalAttributes');

for (const requiredParam of ['string Name', 'ReiconWeight Weight', 'Size', 'string? Color', 'string? Class', 'string? Style']) {
  assert.ok(razorSrc.includes(requiredParam), `ReiconIcon.razor missing parameter containing: ${requiredParam}`);
}

// Verify color sanitization blocks ; < >
assert.ok(razorSrc.includes('SanitizeColor'), 'ReiconIcon.razor missing SanitizeColor helper');
for (const blocked of ["';'", "'<'", "'>'"]) {
  assert.ok(razorSrc.includes(blocked), `SanitizeColor must block ${blocked}`);
}

const codeBlockIdx = razorSrc.indexOf('@code {');
assert.notEqual(codeBlockIdx, -1, 'ReiconIcon.razor missing @code block');
validateCSharpSyntax(razorSrc.slice(codeBlockIdx + '@code '.length), 'ReiconIcon.razor @code');

// 5. Validate .gitignore, README.md, and GitHub workflow
const gitignoreSrc = fs.readFileSync(path.join(PKG_DIR, '.gitignore'), 'utf-8');
for (const entry of ['bin/', 'obj/', 'Generated/']) {
  assert.ok(gitignoreSrc.includes(entry), `.gitignore missing ${entry}`);
}

const readmeSrc = fs.readFileSync(path.join(PKG_DIR, 'README.md'), 'utf-8');
assert.ok(readmeSrc.includes('dotnet add package Reicon.Blazor'), 'README.md missing install command');

const workflowPath = path.join(PKG_DIR, '.github', 'workflows', 'check.yml');
const workflowSrc = fs.readFileSync(workflowPath, 'utf-8');
assert.ok(workflowSrc.includes('dotnet build') && workflowSrc.includes('-c Release'), 'check.yml missing dotnet build -c Release');
assert.ok(workflowSrc.includes('dotnet pack') && workflowSrc.includes('-c Release'), 'check.yml missing dotnet pack -c Release');
assert.ok(workflowSrc.includes('8.0'), 'check.yml missing .NET 8 version');

// 6. Validate ALL generated .cs files
assert.ok(fs.existsSync(GENERATED_DIR), 'Missing Generated/ directory. Run scripts/build.cjs first.');
const generatedFiles = fs.readdirSync(GENERATED_DIR).filter((f) => f.endsWith('.cs')).sort();
assert.ok(generatedFiles.includes('ReiconIcons.cs'), 'Missing Generated/ReiconIcons.cs');

const partFiles = generatedFiles.filter((f) => /^ReiconIcons\.Part\d+\.cs$/.test(f));
assert.ok(partFiles.length > 0, 'No ReiconIcons.PartXX.cs shard files found');

const registrySrc = fs.readFileSync(path.join(GENERATED_DIR, 'ReiconIcons.cs'), 'utf-8');
validateCSharpSyntax(registrySrc, 'Generated/ReiconIcons.cs');
assert.ok(registrySrc.includes('public static IReadOnlyList<string> AllNames'), 'Missing AllNames property');
assert.ok(registrySrc.includes('public static string? Get(string name, ReiconWeight weight'), 'Missing Get method');

const outlineKeys = new Set();
const filledKeys = new Set();
const outlineKeysCI = new Set();
const filledKeysCI = new Set();
const fragmentsForXml = [];

for (const partFile of partFiles) {
  const partPath = path.join(GENERATED_DIR, partFile);
  const partSrc = fs.readFileSync(partPath, 'utf-8');
  validateCSharpSyntax(partSrc, `Generated/${partFile}`);

  const partLabel = partFile.match(/Part(\d+)\.cs$/)[1];
  assert.ok(
    registrySrc.includes(`static partial void RegisterPart${partLabel}();`),
    `ReiconIcons.cs missing declaration for RegisterPart${partLabel}`,
  );
  assert.ok(
    registrySrc.includes(`RegisterPart${partLabel}();`),
    `ReiconIcons.cs static ctor missing call to RegisterPart${partLabel}()`,
  );
  assert.ok(
    partSrc.includes(`static partial void RegisterPart${partLabel}()`),
    `${partFile} missing implementation of RegisterPart${partLabel}()`,
  );

  const entries = parseShardEntries(partSrc, partFile);
  for (const { dict, key, inner } of entries) {
    const keyLower = key.toLowerCase();
    if (dict === 'Outline') {
      assert.ok(!outlineKeysCI.has(keyLower), `Duplicate Outline key "${key}" in ${partFile}`);
      outlineKeys.add(key);
      outlineKeysCI.add(keyLower);
    } else {
      assert.ok(!filledKeysCI.has(keyLower), `Duplicate Filled key "${key}" in ${partFile}`);
      filledKeys.add(key);
      filledKeysCI.add(keyLower);
    }

    assert.ok(inner.length > 0, `Empty SVG markup for ${dict}["${key}"]`);
    assert.ok(!/fill\s*=\s*["']white["']/i.test(inner), `Raw fill="white" leaked into ${dict}["${key}"]`);
    assert.ok(!/<(path|rect|circle|ellipse|line|polygon|polyline|g)[a-zA-Z]+=/.test(inner), `Broken tag in ${dict}["${key}"]`);
    assert.ok(!/<svg\b/i.test(inner) && !/<\/svg>/i.test(inner), `Outer <svg> wrapper leaked into ${dict}["${key}"]`);

    fragmentsForXml.push({ id: `${dict}:${key}`, inner });
  }
}

// Check declared partial methods match actual shard files
const declaredParts = [...registrySrc.matchAll(/static partial void RegisterPart(\d+)\(\);/g)].map((m) => m[1]);
assert.equal(declaredParts.length, partFiles.length, 'Mismatch between declared RegisterPart methods and shard files');

// Check exact icon counts against data/icon-data.json
const expected = loadExpectedStats();
const allKeys = new Set([...outlineKeys, ...filledKeys]);
assert.equal(allKeys.size, expected.icons, `Total icon count mismatch: got ${allKeys.size}, expected ${expected.icons}`);
assert.equal(outlineKeys.size, expected.outline, `Outline count mismatch: got ${outlineKeys.size}, expected ${expected.outline}`);
assert.equal(filledKeys.size, expected.filled, `Filled count mismatch: got ${filledKeys.size}, expected ${expected.filled}`);
assert.equal(fragmentsForXml.length, expected.total, `Total fragment count mismatch: got ${fragmentsForXml.length}, expected ${expected.total}`);

// Sanity checks for specific icons & collision cases
for (const key of ['home', 'heart', 'search3', 'apple', 'checklist', 'check-list']) {
  assert.ok(outlineKeys.has(key), `Missing Outline icon "${key}"`);
}
assert.ok(filledKeys.has('home') && filledKeys.has('heart'), 'Missing Filled icons for home/heart');
assert.ok(!filledKeys.has('apple'), 'Expected apple logo to be Outline-only (tests filled->outline fallback)');

// 7. Validate ALL extracted SVG fragments as well-formed XML via Python xml.etree.ElementTree
const xmlValidatorPy = `
import json, sys, xml.etree.ElementTree as ET

fragments = json.loads(sys.stdin.read())
errors = []
for item in fragments:
    wrapped = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + item['inner'] + '</svg>'
    try:
        root = ET.fromstring(wrapped)
        if not root.tag.endswith('svg'):
            errors.append(f"{item['id']}: unexpected root tag {root.tag}")
    except ET.ParseError as exc:
        errors.append(f"{item['id']}: {exc}")

if errors:
    for err in errors[:20]:
        print(err, file=sys.stderr)
    print(f"Total XML errors: {len(errors)}", file=sys.stderr)
    sys.exit(1)

print(f"XML validation PASSED ({len(fragments)} SVG fragments)")
`;

execFileSync('python3', ['-c', xmlValidatorPy], {
  input: JSON.stringify(fragmentsForXml),
  stdio: ['pipe', 'inherit', 'inherit'],
  maxBuffer: 64 * 1024 * 1024,
});

console.log(
  `reicon-blazor verification PASSED (${allKeys.size} icons: ${outlineKeys.size} outline + ${filledKeys.size} filled = ${fragmentsForXml.length} fragments, ${partFiles.length} shards, csproj + Razor + C# syntax checks)`,
);
