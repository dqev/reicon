export type ReiconWeight = 'Outline' | 'Filled';

export interface ReiconModuleOptions {
  /** Prefix for auto-imported named icon components. Default: `'Reicon'` */
  prefix?: string;
  /** Auto-import all named icon components from `reicon-vue`. Default: `true` */
  autoImport?: boolean;
  /** Name of the dynamic runtime icon component. Default: `'Reicon'` */
  componentName?: string;
  /** Default icon size exposed in `runtimeConfig.public.reicon`. Default: `24` */
  defaultSize?: number | string;
  /** Default icon weight exposed in `runtimeConfig.public.reicon`. Default: `'Outline'` */
  defaultWeight?: ReiconWeight;
}

export interface ReiconModuleMeta {
  name: string;
  configKey: 'reicon';
  compatibility: {
    nuxt: string;
  };
}

export interface ReiconComponentRegistration {
  name: string;
  export?: string;
  filePath: string;
  global?: boolean;
  mode?: 'all' | 'client' | 'server';
}

export interface ReiconSetupHelpers {
  addComponent?: (options: ReiconComponentRegistration) => void;
}

export interface ReiconNuxtModule {
  (inlineOptions?: Partial<ReiconModuleOptions>, nuxt?: any): Promise<void>;
  meta: ReiconModuleMeta;
  configKey: 'reicon';
  defaults: Required<ReiconModuleOptions>;
  setup: (
    options?: Partial<ReiconModuleOptions>,
    nuxt?: any,
    helpers?: ReiconSetupHelpers,
  ) => Promise<void>;
  getMeta: () => Promise<ReiconModuleMeta>;
  getOptions: (
    inlineOptions?: Partial<ReiconModuleOptions>,
    nuxt?: any,
  ) => Promise<Required<ReiconModuleOptions>>;
}

export declare const configKey: 'reicon';
export declare const meta: ReiconModuleMeta;
export declare const defaults: Required<ReiconModuleOptions>;

export declare function setup(
  options?: Partial<ReiconModuleOptions>,
  nuxt?: any,
  helpers?: ReiconSetupHelpers,
): Promise<void>;

export declare const reiconModule: ReiconNuxtModule;
export default reiconModule;
