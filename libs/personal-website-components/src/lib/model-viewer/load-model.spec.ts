import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadModel } from './load-model';
import { Model } from './model';

const MODEL: Model = {
  url: 'assets/models/rock.glb',
  scale: 0.5,
  title: 'Rock',
  author: 'Someone',
  source: 'https://example.com/rock',
  license: 'CC BY 4.0',
};

function serveModel() {
  const gltf = { asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'rock' }] };
  // A real `Response` gives here an ArrayBuffer from outside jsdom, which three.js doesn't recognize
  const file = new TextEncoder().encode(JSON.stringify(gltf)).buffer;
  vi.stubGlobal('fetch', () => Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(file) }));
}

describe('loadModel', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('should load the model in its scale', async () => {
    serveModel();

    const { scene } = await loadModel(MODEL, new AbortController().signal);

    expect(scene.children.map(({ name }) => name)).toEqual(['rock']);
    expect(scene.scale.toArray()).toEqual([0.5, 0.5, 0.5]);
  });

  it('should report a missing file', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('Not found', { status: 404 })));

    await expect(loadModel(MODEL, new AbortController().signal)).rejects.toThrow('status 404');
  });

  it('should give up when nobody needs the model anymore, even if the file has already arrived', async () => {
    serveModel();
    const controller = new AbortController();

    const model = loadModel(MODEL, controller.signal);
    controller.abort();

    await expect(model).rejects.toHaveProperty('name', 'AbortError');
  });
});
