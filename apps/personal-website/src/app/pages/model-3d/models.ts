import type { Model } from 'personal-website-components/model-viewer';

interface NamedModel extends Model {
  /** The key of the translated name. */
  name: string;
}

export const models: [NamedModel, ...NamedModel[]] = [
  {
    name: 'stylized_ww1_plane',
    url: 'assets/models/stylized_ww1_plane.glb',
    scale: 2,
    reflections: 0.2,
    title: 'Stylized WW1 Plane',
    author: 'AntijnvanderGun',
    source: 'https://skfb.ly/6ZFnM',
    license: 'CC BY 4.0',
  },
  {
    name: 'hover_bike',
    url: 'assets/models/hover_bike.glb',
    scale: 0.0045,
    glow: { strength: 0.7, radius: 0, threshold: 2 },
    reflections: 0.3,
    title: 'Hover bike - "The Rocket"',
    author: 'TuppsM',
    source: 'https://skfb.ly/6RvML',
    license: 'CC BY 4.0',
  },
  {
    name: 'sea_turtle',
    url: 'assets/models/sea_turtle_lowpoly.glb',
    scale: 1.22,
    glow: { strength: 0.3, radius: 0, threshold: 0.4 },
    reflections: 0.6,
    title: 'Sea Turtle Lowpoly Animated',
    author: 'kenchoo',
    source: 'https://sketchfab.com/3d-models/sea-turtle-lowpoly-animated-ea29d144296245c4bab3484575f2ffca',
    license: 'CC BY 4.0',
    basedOn: {
      title: 'Sea turtle',
      author: 'C.J..Goldman',
      source: 'https://skfb.ly/oKOFS',
      license: 'CC BY 4.0',
    },
  },
];
