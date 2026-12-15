/** Every model shown on the website has to link to its license. */
export const LICENSES = {
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-NC 4.0': 'https://creativecommons.org/licenses/by-nc/4.0/',
};

/** A 3D model with the details that its license requires to show. */
export interface Model {
  /** A file in the GLB format. */
  url: string;
  /** Models come in very different units. */
  scale: number;
  title: string;
  author: string;
  source: string;
  license: keyof typeof LICENSES;
}
