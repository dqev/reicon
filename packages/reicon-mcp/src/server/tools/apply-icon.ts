import { generateCode } from '../../core/codegen.js';
import { detectFramework, getPackageInfo } from '../../core/detect-framework.js';
import { loadIndex, loadSearchIndex } from '../../core/load-index.js';
import { findIcon, findSearchIcon } from '../../core/search.js';
import type { ApplyIconInput, Framework, IconEntry } from '../../core/types.js';

export function handleApplyIcon(args: ApplyIconInput) {
  const detection = args.framework === 'auto' ? detectFramework(args.projectDir) : null;
  const resolvedFramework: Framework = detection ? detection.framework : (args.framework as Framework);

  let icon: IconEntry | undefined;
  if (resolvedFramework === 'svg') {
    icon = findIcon(loadIndex(), args.name);
  } else {
    const slim = findSearchIcon(loadSearchIndex(), args.name);
    if (slim) {
      // Avoid loading the 8.15 MB SVG payload for framework component snippets
      const weights: IconEntry['weights'] = {};
      for (const w of slim.weights) {
        weights[w] = { code: '', viewBox: '0 0 24 24' };
      }
      icon = { name: slim.name, pascal: slim.pascal, category: slim.category, tags: slim.tags, weights };
    }
  }

  if (!icon) {
    return {
      error: `Icon "${args.name}" not found. Use search_icons to find the correct name.`,
    };
  }

  const result = generateCode(icon, { ...args, framework: resolvedFramework });
  if ('error' in result) return result;

  const pkgInfo = getPackageInfo(resolvedFramework);

  return {
    ...result,
    meta: {
      name: icon.name,
      pascal: icon.pascal,
      weight: args.weight,
      framework: resolvedFramework,
      packageName: pkgInfo.packageName,
      installCommand: pkgInfo.installCommand,
      ...(detection
        ? {
            detected: true,
            installed: detection.installed,
            confidence: detection.confidence,
            evidence: detection.evidence,
          }
        : {}),
      size: args.size ?? 24,
    },
  };
}
