import { jsx } from '@builder.io/qwik';

const W_MAP = { Filled: 'F', Outline: 'O' };
const DEFAULT_STROKE_WIDTH = 1.5;

function getNumericStrokeWidth(strokeWidth) {
  if (typeof strokeWidth === 'number') {
    return Number.isFinite(strokeWidth) ? Math.max(0, strokeWidth) : null;
  }
  if (typeof strokeWidth !== 'string' || strokeWidth.trim() === '') {
    return null;
  }
  const n = Number(strokeWidth);
  return Number.isFinite(n) ? Math.max(0, n) : null;
}

function hashIconHtml(html) {
  let hash = 2166136261;
  for (let i = 0; i < html.length; i += 1) {
    hash ^= html.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function getStrokeAdjustmentIdPrefix(displayName, html) {
  const safeName = displayName.replace(/[^a-zA-Z0-9_-]/g, '-');
  return `reicon-${safeName}-${hashIconHtml(html)}`;
}

function getExpandedPathData(displayName, html) {
  if (!html || html.includes('stroke-width=')) return null;
  return {
    html,
    strokeAdjustmentIdPrefix: getStrokeAdjustmentIdPrefix(displayName, html),
  };
}

function adjustExpandedPaths(prefix, html, strokeWidth) {
  const num = getNumericStrokeWidth(strokeWidth);
  if (num == null || num === DEFAULT_STROKE_WIDTH) return html;
  const delta = Math.abs(num - DEFAULT_STROKE_WIDTH);
  if (num > DEFAULT_STROKE_WIDTH) {
    return `<g stroke="currentColor" stroke-width="${delta}" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">${html}</g>`;
  }
  const safeSw = String(num).replace(/[^a-zA-Z0-9_-]/g, '-');
  const adjId = `${prefix}-${safeSw}`;
  const srcId = `${adjId}-source`;
  const maskId = `${adjId}-mask`;
  const inheritable = html.replace(/\sfill="currentColor"/g, '');
  return `<defs><g id="${srcId}">${inheritable}</g><mask id="${maskId}" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="-12" y="-12" width="48" height="48"><use href="#${srcId}" fill="white"/><use href="#${srcId}" fill="none" stroke="black" stroke-width="${delta}" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><use href="#${srcId}" fill="currentColor" mask="url(#${maskId})"/>`;
}

function mergeClasses(userClass, userClassName) {
  const parts = ['reicon'];
  if (userClass) parts.push(String(userClass));
  if (userClassName) parts.push(String(userClassName));
  return parts.join(' ');
}

function mergeStyle(color, style) {
  if (color == null) return style;
  if (typeof style === 'string') {
    return `color:${color};${style}`;
  }
  if (style && typeof style === 'object') {
    return { color, ...style };
  }
  return { color };
}

/**
 * Factory that builds a Qwik icon component.
 * @param {string} displayName  PascalCase icon name
 * @param {Object} iconData     { F?: string, O?: string }
 */
export function createIcon(displayName, iconData) {
  const expandedPathData = {
    F: getExpandedPathData(displayName, iconData.F),
    O: getExpandedPathData(displayName, iconData.O),
  };

  /**
   * @param {import('./createIcon.js').IconProps} props
   * @returns {import('@builder.io/qwik').JSXOutput}
   */
  const Icon = (props = {}) => {
    const {
      color,
      secondaryColor: _secondaryColor,
      size = 24,
      weight = 'Outline',
      strokeWidth,
      class: userClass,
      className,
      style,
      ...rest
    } = props;

    const key = W_MAP[weight] || 'O';
    const resolvedKey = iconData[key] ? key : Object.keys(iconData)[0];
    let html = (resolvedKey && iconData[resolvedKey]) || '';
    let inheritedStrokeWidth;

    if (strokeWidth != null) {
      const expanded = resolvedKey ? expandedPathData[resolvedKey] : null;
      if (expanded) {
        html = adjustExpandedPaths(expanded.strokeAdjustmentIdPrefix, expanded.html, strokeWidth);
      } else if (html.includes('stroke-width=')) {
        html = html.replace(/\sstroke-width="[^"]*"/g, '');
        inheritedStrokeWidth = strokeWidth;
      }
    }

    return jsx('svg', {
      xmlns: 'http://www.w3.org/2000/svg',
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      'stroke-width': inheritedStrokeWidth,
      class: mergeClasses(userClass, className),
      style: mergeStyle(color, style),
      ...rest,
      dangerouslySetInnerHTML: html,
    });
  };

  Object.defineProperty(Icon, 'name', { value: displayName });
  return Icon;
}

export default createIcon;
