/** Every model shown on the website has to link to its license. */
export const LICENSES = {
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
};

/** The details of somebody's work that its license requires to show. */
export interface Credit {
  title: string;
  author: string;
  source: string;
  license: keyof typeof LICENSES;
}

/** How the light spreads around the brightest parts of a model. */
export interface GlowOptions {
  strength: number;
  /** From 0 to 1. */
  radius: number;
  /** Darker parts don't glow. White has 1, and parts that shine have more. */
  threshold: number;
}

export interface Model extends Credit {
  /** A file in the GLB format. */
  url: string;
  /** Models come in very different units. */
  scale: number;
  /** Turned by 180 degrees at the start. */
  turnedAround?: boolean;
  glow?: GlowOptions;
  /** How strongly the model reflects its surroundings. Without it there are no reflections. */
  reflections?: number;
  /** The work of another author that this model was made from. */
  basedOn?: Credit;
}
