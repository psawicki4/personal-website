import { PMREMGenerator, WebGLRenderer, WebGLRenderTarget } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { compileShaders } from './compile-shaders';

/** Draws a room with lamps that metal and paint can reflect. It needs no files. */
export async function createSurroundings(renderer: WebGLRenderer): Promise<WebGLRenderTarget> {
  const room = new RoomEnvironment();
  const generator = new PMREMGenerator(renderer);
  // A little blur hides the edges of the lamps. Half of the default size looks the same and takes 4 times less work
  const draw = () => generator.fromScene(room, 0.04, 0.1, 100, { size: 128 });

  await compileShaders(renderer, () => draw().dispose());
  const surroundings = draw();
  generator.dispose();
  room.dispose();
  return surroundings;
}
