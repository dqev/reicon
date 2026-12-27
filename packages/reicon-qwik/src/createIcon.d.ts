import type { QwikIntrinsicElements, JSXOutput } from '@builder.io/qwik';

export type IconWeight = 'Filled' | 'Outline';

export interface IconProps extends Omit<QwikIntrinsicElements['svg'], 'color' | 'size'> {
  /** Primary color. Default: inherits from CSS */
  color?: string;
  /** Secondary color. Default: same as color */
  secondaryColor?: string;
  /** Icon size (px when number). Default: `24` */
  size?: number | string;
  /** Icon weight / style. Default: `Outline` */
  weight?: IconWeight;
  /** Override the visual stroke width across icon weights. Default: `1.5` */
  strokeWidth?: number | string;
  /** Alias for `class` */
  className?: string;
}

export type IconComponent = (props?: IconProps) => JSXOutput;

export declare function createIcon(
  displayName: string,
  iconData: Partial<Record<string, string>>,
): IconComponent;

export default createIcon;
