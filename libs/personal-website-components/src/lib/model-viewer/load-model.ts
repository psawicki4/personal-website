import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTF, GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Model } from './model';

export async function loadModel({ url, scale }: Model, signal: AbortSignal): Promise<GLTF> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Cannot load ${url}, status ${response.status}`);
  }

  // The files are compressed with meshopt
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await response.arrayBuffer(), '');
  signal.throwIfAborted();
  gltf.scene.scale.setScalar(scale);
  return gltf;
}
