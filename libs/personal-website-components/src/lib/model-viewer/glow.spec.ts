import { PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer, WebGLRenderTarget } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Glow } from './glow';

describe('Glow', () => {
  it('should draw the scene with as many pixels as the canvas has, and the glow with fewer', () => {
    const sizes: (number[] | null)[] = [];
    const renderer = {
      outputColorSpace: SRGBColorSpace,
      getPixelRatio: () => 2,
      getRenderTarget: () => null,
      setRenderTarget: (target: WebGLRenderTarget | null) => sizes.push(target && [target.width, target.height]),
      getClearColor: vi.fn(),
      getClearAlpha: vi.fn(),
      setClearColor: vi.fn(),
      clear: vi.fn(),
      render: vi.fn(),
    };
    const options = { strength: 1, radius: 0, threshold: 1 };
    const glow = new Glow(renderer as unknown as WebGLRenderer, new Scene(), new PerspectiveCamera(), options);

    glow.resize(400, 500, 2);
    glow.render();

    const [scene, brightParts] = sizes;
    expect(scene).toEqual([800, 1000]);
    expect(brightParts).toEqual([200, 250]);
  });
});
