import { Material, Mesh, Object3D, SkinnedMesh, Texture } from 'three';

// `instanceof` alone would narrow to types with `any` inside
const isMesh = (object: Object3D): object is Mesh => object instanceof Mesh;
const isTexture = (value: unknown): value is Texture => value instanceof Texture;

/** Frees the memory of the graphics card. Three.js leaves that to the application. */
export function disposeModel(model: Object3D) {
  model.traverse((object) => {
    if (isMesh(object)) {
      object.geometry.dispose();
      [object.material].flat().forEach(disposeMaterial);
    }
    if (object instanceof SkinnedMesh) {
      object.skeleton.dispose();
    }
  });
}

function disposeMaterial(material: Material) {
  for (const texture of Object.values(material).filter(isTexture)) {
    texture.dispose();
    // GLTFLoader reads pictures as ImageBitmaps, which keep their memory until they are closed
    (texture.image as Partial<ImageBitmap> | null)?.close?.();
  }
  material.dispose();
}
