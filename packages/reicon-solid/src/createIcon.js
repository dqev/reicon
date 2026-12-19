import { splitProps, mergeProps, createEffect } from 'solid-js';
import * as web from 'solid-js/web';

const W_MAP = { Filled: 'F', Outline: 'O' };
const DEFAULT_STROKE_WIDTH = 1.5;

let svgTemplate;
function getSvgTemplate() {
  if (!svgTemplate) {
    svgTemplate = web.template('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">');
  }
  return svgTemplate;
}

function getNumericStrokeWidth(strokeWidth) {
  if (typeof strokeWidth === 'number') {
    return Number.isFinite(strokeWidth) ? Math.max(0, strokeWidth) : null;
  }

  if (typeof strokeWidth !== 'string' || strokeWidth.trim() === '') {
    return null;
  }

  const numericStrokeWidth = Number(strokeWidth);
  return Number.isFinite(numericStrokeWidth) ? Math.max(0, numericStrokeWidth) : null;
}

function hashIconHtml(html) {
  let hash = 2166136261;

  for (let index = 0; index < html.length; index += 1) {
    hash ^= html.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(36);
}

function getStrokeAdjustmentIdPrefix(displayName, html) {
  const safeDisplayName = displayName.replace(/[^a-zA-Z0-9_-]/g, '-');
  return `reicon-${safeDisplayName}-${hashIconHtml(html)}`;
}

function getExpandedPathData(displayName, html) {
  if (!html || html.includes('stroke-width=')) {
    return null;
  }

  return {
    html,
    strokeAdjustmentIdPrefix: getStrokeAdjustmentIdPrefix(displayName, html),
  };
}

function adjustExpandedPaths(adjustmentIdPrefix, html, strokeWidth) {
  const numericStrokeWidth = getNumericStrokeWidth(strokeWidth);

  if (numericStrokeWidth == null || numericStrokeWidth === DEFAULT_STROKE_WIDTH) {
    return html;
  }

  const strokeAdjustment = Math.abs(numericStrokeWidth - DEFAULT_STROKE_WIDTH);

  if (numericStrokeWidth > DEFAULT_STROKE_WIDTH) {
    return `<g stroke="currentColor" stroke-width="${strokeAdjustment}" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">${html}</g>`;
  }

  const safeStrokeWidth = String(numericStrokeWidth).replace(/[^a-zA-Z0-9_-]/g, '-');
  const adjustmentId = `${adjustmentIdPrefix}-${safeStrokeWidth}`;
  const sourceId = `${adjustmentId}-source`;
  const maskId = `${adjustmentId}-mask`;
  const inheritableHtml = html.replace(/\sfill="currentColor"/g, '');

  return `<defs><g id="${sourceId}">${inheritableHtml}</g><mask id="${maskId}" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="-12" y="-12" width="48" height="48"><use href="#${sourceId}" fill="white"/><use href="#${sourceId}" fill="none" stroke="black" stroke-width="${strokeAdjustment}" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><use href="#${sourceId}" fill="currentColor" mask="url(#${maskId})"/>`;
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
  return { color, ...style };
}

/**
 * Factory that builds a SolidJS icon component.
 * @param {string} displayName  PascalCase icon name
 * @param {Object} iconData     { F?: string, O?: string }
 */
const createIcon = (displayName, iconData) => {
  const expandedPathData = {
    F: getExpandedPathData(displayName, iconData.F),
    O: getExpandedPathData(displayName, iconData.O),
  };

  /**
   * @param {import('./createIcon').IconProps} props
   * @returns {import('solid-js').JSX.Element}
   */
  const Icon = (props) => {
    const [local, rest] = splitProps(props, [
      'color',
      'secondaryColor',
      'size',
      'weight',
      'strokeWidth',
      'class',
      'className',
      'style',
    ]);

    const resolveRenderState = () => {
      const weight = local.weight ?? 'Outline';
      const key = W_MAP[weight] || 'O';
      let html = iconData[key] || iconData[Object.keys(iconData)[0]] || '';
      let inheritedStrokeWidth;

      if (local.strokeWidth != null) {
        const expandedPaths = expandedPathData[key];

        if (expandedPaths) {
          html = adjustExpandedPaths(
            expandedPaths.strokeAdjustmentIdPrefix,
            expandedPaths.html,
            local.strokeWidth,
          );
        } else if (html.includes('stroke-width=')) {
          html = html.replace(/\sstroke-width="[^"]*"/g, '');
          inheritedStrokeWidth = local.strokeWidth;
        }
      }

      return { html, inheritedStrokeWidth };
    };

    const svgProps = mergeProps(
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        fill: 'none',
        get width() {
          return local.size ?? 24;
        },
        get height() {
          return local.size ?? 24;
        },
        get 'stroke-width'() {
          return resolveRenderState().inheritedStrokeWidth;
        },
        get class() {
          return mergeClasses(local.class, local.className);
        },
        get style() {
          return mergeStyle(local.color, local.style);
        },
      },
      rest,
    );

    if (web.isServer) {
      return web.ssrElement(
        'svg',
        svgProps,
        () => web.ssr([resolveRenderState().html]),
        false,
      );
    }

    const el = getSvgTemplate()();
    web.spread(el, svgProps, true, true);
    createEffect(() => {
      el.innerHTML = resolveRenderState().html;
    });
    return el;
  };

  Object.defineProperty(Icon, 'name', { value: displayName });
  return Icon;
};

export { createIcon };
export default createIcon;
