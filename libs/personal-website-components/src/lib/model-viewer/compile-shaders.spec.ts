import { firstValueFrom, Subject } from 'rxjs';
import { Camera, Scene, WebGLRenderer } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { compileShaders } from './compile-shaders';

describe('compileShaders', () => {
  const scene = new Scene();
  const camera = new Camera();

  function createRenderer(compiled = Promise.resolve()) {
    const fake = { render: vi.fn(), compileAsync: vi.fn(() => compiled) };
    return { fake, renderer: fake as unknown as WebGLRenderer, render: fake.render };
  }

  it('should compile what would be drawn, and draw nothing', async () => {
    const { fake, renderer, render } = createRenderer();

    await compileShaders(renderer, () => renderer.render(scene, camera));

    expect(fake.compileAsync).toHaveBeenCalledExactlyOnceWith(scene, camera);
    expect(render).not.toHaveBeenCalled();
  });

  it('should wait for the shaders, but let other code draw in the meantime', async () => {
    const compiled = new Subject<void>();
    const { renderer, render } = createRenderer(firstValueFrom(compiled));
    const done = vi.fn();

    const result = compileShaders(renderer, () => renderer.render(scene, camera)).then(done);
    renderer.render(scene, camera);
    expect(render).toHaveBeenCalledOnce();
    await new Promise((resolve) => setTimeout(resolve));
    expect(done).not.toHaveBeenCalled();

    compiled.next();
    await result;
    expect(done).toHaveBeenCalled();
  });

  it('should leave the renderer working when drawing fails', async () => {
    const { renderer, render } = createRenderer();

    await expect(
      compileShaders(renderer, () => {
        throw new Error('Broken');
      })
    ).rejects.toThrow('Broken');

    renderer.render(scene, camera);
    expect(render).toHaveBeenCalledOnce();
  });

  it('should wait for the shaders also when drawing fails later, because three.js still needs the materials', async () => {
    const compiled = new Subject<void>();
    const { renderer } = createRenderer(firstValueFrom(compiled));
    const failed = vi.fn();

    const result = compileShaders(renderer, () => {
      renderer.render(scene, camera);
      throw new Error('Broken');
    }).catch(failed);
    await new Promise((resolve) => setTimeout(resolve));
    expect(failed).not.toHaveBeenCalled();

    compiled.next();
    await result;
    expect(failed).toHaveBeenCalledWith(new Error('Broken'));
  });
});
