import type { Prediction } from 'gpu-icons-search';

export type IconWeight = 'Outline' | 'Filled';

export type Framework =
  | 'react'
  | 'react-native'
  | 'vue'
  | 'nuxt'
  | 'svelte'
  | 'angular'
  | 'astro'
  | 'hono'
  | 'solid'
  | 'preact'
  | 'qwik'
  | 'sprite'
  | 'vanilla'
  | 'html'
  | 'svg'
  | 'flutter'
  | 'compose'
  | 'swift'
  | 'laravel'
  | 'rails'
  | 'blazor';

export interface IconWeightData {
  code: string;
  viewBox: string;
}

export interface IconEntry {
  name: string;
  pascal: string;
  category: string;
  tags: string[];
  weights: Partial<Record<IconWeight, IconWeightData>>;
}

export interface IconIndex {
  icons: IconEntry[];
  categories: string[];
}

export interface SearchIndexIcon {
  name: string;
  pascal: string;
  category: string;
  tags: string[];
  weights: IconWeight[];
}

export interface PreparedIconEntry extends SearchIndexIcon {
  nameNorm: string;
  catNorm: string;
  tagsNorm: string[];
  hasOutline: boolean;
  hasFilled: boolean;
}

export interface SearchIndex {
  icons: PreparedIconEntry[];
  categories: string[];
  byExact: Map<string, PreparedIconEntry>;
  byLower: Map<string, PreparedIconEntry>;
  byCompact: Map<string, PreparedIconEntry>;
}

export interface SearchResult {
  name: string;
  pascal: string;
  weight: IconWeight;
  category: string;
  tags: string[];
  score: number;
}

export interface SearchOptions {
  weight?: IconWeight;
  limit?: number;
  predictions?: Prediction[];
}

export interface ApplyIconInput {
  name: string;
  weight: IconWeight;
  framework: Framework | 'auto';
  projectDir?: string;
  size?: number;
  color?: string;
  componentName?: string;
}

export interface ApplyIconOutput {
  importStatement: string;
  docsSnippet: string;
}
