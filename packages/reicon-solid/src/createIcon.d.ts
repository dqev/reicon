import type { Component, JSX } from 'solid-js';

export type IconWeight = 'Filled' | 'Outline';

export interface IconProps extends Omit<JSX.SvgSVGAttributes<SVGSVGElement>, 'color'> {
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

export type IconComponent = Component<IconProps>;

export declare function createIcon(
  displayName: string,
  iconData: Partial<Record<string, string>>,
): IconComponent;

export default createIcon;
