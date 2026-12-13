import * as THREE from 'three';
import { isVisible, type ViewState } from './selection';

export interface AnatomyBatch {
  mesh: THREE.BatchedMesh;
  idToName: string[];
  nameToId: Map<string, number>;
  baseColor: THREE.Color;
}

export const HIGHLIGHT_COLOR = new THREE.Color(0x4fb3bf);

// KHR_mesh_quantization / meshopt produce normalized integer attributes. BatchedMesh copies the
// first geometry's array type, so every geometry is converted to Float32 first.
function toFloat(attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute): THREE.BufferAttribute {
  const out = new Float32Array(attr.count * attr.itemSize);
  for (let i = 0; i < attr.count; i++) {
    for (let k = 0; k < attr.itemSize; k++) out[i * attr.itemSize + k] = attr.getComponent(i, k);
  }
  return new THREE.BufferAttribute(out, attr.itemSize);
}

/** Merge single-material meshes into one BatchedMesh (one draw call), keeping per-node identity. */
export function buildBatch(sources: THREE.Mesh[]): AnatomyBatch {
  if (sources.length === 0) throw new Error('buildBatch: no meshes');
  const material = sources[0]!.material;
  if (Array.isArray(material) || sources.some((m) => m.material !== material)) {
    throw new Error('buildBatch requires one shared material');
  }
  const geoms = sources.map((m) => {
    const src = m.geometry;
    const index = src.getIndex();
    if (!index) throw new Error(`buildBatch: ${m.name} is not indexed`);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', toFloat(src.getAttribute('position')));
    g.setAttribute('normal', toFloat(src.getAttribute('normal')));
    g.setIndex(new THREE.BufferAttribute(Uint32Array.from(index.array), 1));
    return g;
  });
  const vertexCount = geoms.reduce((n, g) => n + g.getAttribute('position').count, 0);
  const indexCount = geoms.reduce((n, g) => n + (g.getIndex()?.count ?? 0), 0);

  // Per-instance colors carry the base color so highlighting is a true color swap.
  const batchMaterial = (material as THREE.MeshStandardMaterial).clone();
  const baseColor = batchMaterial.color.clone();
  batchMaterial.color.set(1, 1, 1);

  const mesh = new THREE.BatchedMesh(sources.length, vertexCount, indexCount, batchMaterial);
  const idToName: string[] = [];
  const nameToId = new Map<string, number>();
  sources.forEach((m, i) => {
    const id = mesh.addInstance(mesh.addGeometry(geoms[i]!));
    mesh.setMatrixAt(id, m.matrixWorld);
    mesh.setColorAt(id, baseColor);
    idToName[id] = m.name;
    nameToId.set(m.name, id);
  });
  geoms.forEach((g) => g.dispose());
  return { mesh, idToName, nameToId, baseColor };
}

export function applyView(batch: AnatomyBatch, view: ViewState): void {
  batch.idToName.forEach((name, id) => {
    batch.mesh.setVisibleAt(id, isVisible(view, name));
    batch.mesh.setColorAt(id, name === view.selected ? HIGHLIGHT_COLOR : batch.baseColor);
  });
}

export function visibleCount(batch: AnatomyBatch): number {
  return batch.idToName.filter((_, id) => batch.mesh.getVisibleAt(id)).length;
}
