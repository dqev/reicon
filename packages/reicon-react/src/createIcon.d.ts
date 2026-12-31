import { ForwardRefExoticComponent, RefAttributes, SVGAttributes } from 'react';

export type IconWeight = 'Filled' | 'Outline';

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'color'> {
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
}

export type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;

/** Props of an icon drawn in one weight (`reicon-react/outline`, `reicon-react/filled`): no `weight`. */
export type SingleWeightIconProps = Omit<IconProps, 'weight'>;

/** An icon drawn in one weight: `Heart` from `reicon-react/outline`, `HeartFilled` from `reicon-react/filled`. */
export type SingleWeightIconComponent = ForwardRefExoticComponent<SingleWeightIconProps & RefAttributes<SVGSVGElement>>;

export declare function createIcon(
  displayName: string,
  iconData: Partial<Record<string, string>>,
): IconComponent;

export default createIcon;
