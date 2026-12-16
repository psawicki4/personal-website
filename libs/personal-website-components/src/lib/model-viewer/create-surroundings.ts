import { PMREMGenerator, WebGLRenderer, WebGLRenderTarget } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** Draws a room with lamps that metal and paint can reflect. It needs no files. */
export function createSurroundings(renderer: WebGLRenderer): WebGLRenderTarget {
  const room = new RoomEnvironment();
  const generator = new PMREMGenerator(renderer);
  // A little blur hides the edges of the lamps
  const surroundings = generator.fromScene(room, 0.04);
  generator.dispose();
  room.dispose();
  return surroundings;
}
