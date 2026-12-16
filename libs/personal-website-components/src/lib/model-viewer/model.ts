/** Every model shown on the website has to link to its license. */
export const LICENSES = {
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-NC 4.0': 'https://creativecommons.org/licenses/by-nc/4.0/',
};

/** How the light spreads around the brightest parts of a model. */
export interface GlowOptions {
  strength: number;
  /** From 0 to 1. */
  radius: number;
  /** Darker parts don't glow. White has 1, and parts that shine have more. */
  threshold: number;
}

/** A 3D model with the details that its license requires to show. */
export interface Model {
  /** A file in the GLB format. */
  url: string;
  /** Models come in very different units. */
  scale: number;
  glow?: GlowOptions;
  /** How strongly the model reflects its surroundings. Without it there are no reflections. */
  reflections?: number;
  title: string;
  author: string;
  source: string;
  license: keyof typeof LICENSES;
}
