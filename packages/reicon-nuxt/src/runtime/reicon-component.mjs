import { defineComponent, h } from 'vue';
import * as ReiconIcons from 'reicon-vue';

// Auto-synced by scripts/build.cjs for icons whose PascalCase differs from naive kebab conversion.
const KEBAB_ALIASES = /* @reicon-aliases-start */ {
  'check-list': 'CheckListNotes',
} /* @reicon-aliases-end */;

const DISALLOWED_EXPORTS = new Set(['createIcon', 'default', '__esModule']);
const warnedIcons = new Set();

function isDev() {
  try {
    if (
      typeof import.meta !== 'undefined' &&
      import.meta.env &&
      typeof import.meta.env.DEV === 'boolean'
    ) {
      return import.meta.env.DEV;
    }
  } catch {
    // ignore unavailable import.meta.env
  }
  if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV) {
    return process.env.NODE_ENV !== 'production';
  }
  return true;
}

function warnUnknownIcon(name) {
  if (!isDev()) return;
  const key = String(name);
  if (warnedIcons.has(key)) return;
  warnedIcons.add(key);
  console.warn(
    `[reicon-nuxt] Unknown icon "${key}". Check available names at https://reicon.dev`,
  );
}

/**
 * Reset the dev warning cache (useful in tests).
 */
export function resetReiconWarnings() {
  warnedIcons.clear();
}

function toPascalCase(str) {
  return str
    .split('-')
    .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ''))
    .join('');
}

function hasIconExport(key) {
  return (
    !DISALLOWED_EXPORTS.has(key) &&
    Object.prototype.hasOwnProperty.call(ReiconIcons, key) &&
    ReiconIcons[key] != null
  );
}

/**
 * Resolve a kebab-case or PascalCase icon name to its `reicon-vue` component.
 * @param {string} name
 * @returns {any | null}
 */
export function resolveIcon(name) {
  if (typeof name !== 'string') return null;
  const trimmed = name.trim();
  if (!trimmed) return null;

  // 1. Direct PascalCase match (e.g. "Home", "AltArrowDown", "CheckListNotes")
  if (hasIconExport(trimmed)) {
    return ReiconIcons[trimmed];
  }

  // 2. Collision alias match (e.g. "check-list" -> "CheckListNotes")
  const alias = KEBAB_ALIASES[trimmed];
  if (alias && hasIconExport(alias)) {
    return ReiconIcons[alias];
  }

  // 3. Kebab-case -> PascalCase (e.g. "home" -> "Home", "alt-arrow-down" -> "AltArrowDown")
  const pascal = toPascalCase(trimmed);
  if (pascal && hasIconExport(pascal)) {
    return ReiconIcons[pascal];
  }

  return null;
}

export const Reicon = defineComponent({
  name: 'Reicon',
  inheritAttrs: false,
  props: {
    /** Icon name in kebab-case (e.g. `"alt-arrow-down"`) or PascalCase (e.g. `"AltArrowDown"`). */
    name: { type: String, required: true },
    /** Icon width & height (number = px, string = CSS unit). Default: `24`. */
    size: { type: [Number, String], default: 24 },
    /** Icon style variant: `'Outline'` | `'Filled'`. Default: `'Outline'`. */
    weight: {
      type: String,
      default: 'Outline',
      validator: (v) => ['Outline', 'Filled'].includes(String(v)),
    },
    /** Primary icon stroke/fill color. */
    color: { type: String, default: undefined },
    /** Optional secondary icon color. */
    secondaryColor: { type: String, default: undefined },
    /** Override stroke-width on stroked weights. */
    strokeWidth: { type: [Number, String], default: undefined },
  },
  setup(props, { attrs = {} } = {}) {
    return () => {
      const IconComponent = resolveIcon(props.name);
      if (!IconComponent) {
        warnUnknownIcon(props.name);
        return null;
      }

      const iconProps = {
        ...attrs,
        size: props.size ?? 24,
        weight: props.weight ?? 'Outline',
      };

      if (props.color !== undefined) iconProps.color = props.color;
      if (props.secondaryColor !== undefined) iconProps.secondaryColor = props.secondaryColor;
      if (props.strokeWidth !== undefined) iconProps.strokeWidth = props.strokeWidth;

      return h(IconComponent, iconProps);
    };
  },
});

export default Reicon;
