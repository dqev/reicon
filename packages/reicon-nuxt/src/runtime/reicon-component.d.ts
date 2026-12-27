import type { DefineComponent } from 'vue';

export type ReiconWeight = 'Outline' | 'Filled';

export interface ReiconProps {
  /** Icon name in kebab-case (e.g. `"alt-arrow-down"`) or PascalCase (e.g. `"AltArrowDown"`). */
  name: string;
  /** Icon width & height (number = px, string = CSS unit). Default: `24`. */
  size?: number | string;
  /** Icon style variant: `'Outline'` | `'Filled'`. Default: `'Outline'`. */
  weight?: ReiconWeight;
  /** Primary icon stroke/fill color. */
  color?: string;
  /** Optional secondary icon color. */
  secondaryColor?: string;
  /** Override stroke-width on stroked weights. */
  strokeWidth?: number | string;
}

export declare const Reicon: DefineComponent<ReiconProps>;
export declare function resolveIcon(name: string): DefineComponent | null;
export declare function resetReiconWarnings(): void;
export default Reicon;
