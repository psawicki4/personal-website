import { WebGLRenderer } from 'three';

/**
 * Runs code that draws, but instead of drawing it compiles the shaders in the background. Otherwise the first
 * drawing would wait for them and block the whole page, on Windows for almost a second.
 */
export async function compileShaders(renderer: WebGLRenderer, draw: () => void): Promise<void> {
  const compiled: Promise<unknown>[] = [];
  // eslint-disable-next-line @typescript-eslint/unbound-method -- in three.js it works without `this`
  const { render } = renderer;
  renderer.render = (scene, camera) => {
    compiled.push(renderer.compileAsync(scene, camera));
  };
  try {
    draw();
  } finally {
    renderer.render = render;
    // Three.js can't stop compiling, so also after an error the materials have to stay until it ends
    await Promise.all(compiled);
  }
}
