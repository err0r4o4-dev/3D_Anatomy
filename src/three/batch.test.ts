import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { applyView, buildBatch, HIGHLIGHT_COLOR } from './batch';
import { initialView, viewReducer } from './selection';

function triangle(name: string, quantized = false): THREE.Mesh {
  const g = new THREE.BufferGeometry();
  if (quantized) {
    // Int16 normalized positions, as produced by KHR_mesh_quantization.
    g.setAttribute('position', new THREE.BufferAttribute(new Int16Array([0, 0, 0, 32767, 0, 0, 0, 32767, 0]), 3, true));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array([0, 0, 127, 0, 0, 127, 0, 0, 127]), 3, true));
  } else {
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 3));
  }
  g.setIndex([0, 1, 2]);
  const m = new THREE.Mesh(g, sharedMaterial);
  m.name = name;
  m.updateMatrixWorld(true);
  return m;
}
const sharedMaterial = new THREE.MeshStandardMaterial({ color: 0xb85c54 });

describe('buildBatch', () => {
  it('maps every source mesh to one instance and back', () => {
    const b = buildBatch([triangle('FJ1'), triangle('FJ2', true)]);
    expect(b.idToName).toEqual(['FJ1', 'FJ2']);
    expect(b.nameToId.get('FJ2')).toBe(1);
    expect(b.mesh).toBeInstanceOf(THREE.BatchedMesh);
  });

  it('dequantizes normalized attributes to Float32', () => {
    const b = buildBatch([triangle('FJ1', true)]);
    const pos = b.mesh.geometry.getAttribute('position');
    expect(pos.array).toBeInstanceOf(Float32Array);
    expect(pos.getX(1)).toBeCloseTo(1, 4);
  });

  it('rejects meshes with different materials', () => {
    const other = triangle('FJ2');
    other.material = new THREE.MeshStandardMaterial();
    expect(() => buildBatch([triangle('FJ1'), other])).toThrow(/one shared material/);
  });
});

describe('applyView', () => {
  it('applies visibility and highlight from the view state', () => {
    const b = buildBatch([triangle('FJ1'), triangle('FJ2'), triangle('FJ3')]);
    let view = viewReducer(initialView, { type: 'toggleHidden', name: 'FJ3' });
    view = viewReducer(view, { type: 'select', name: 'FJ1' });
    applyView(b, view);
    expect(b.mesh.getVisibleAt(0)).toBe(true);
    expect(b.mesh.getVisibleAt(2)).toBe(false);
    const c0 = new THREE.Color();
    const c1 = new THREE.Color();
    b.mesh.getColorAt(0, c0);
    b.mesh.getColorAt(1, c1);
    // Instance colors are stored in a Float32 texture, so compare approximately.
    expect(c0.r).toBeCloseTo(HIGHLIGHT_COLOR.r, 5); // selected one is highlighted
    expect(c1.r).toBeCloseTo(b.baseColor.r, 5);
    expect(c1.g).toBeCloseTo(b.baseColor.g, 5);
    expect(Math.abs(c0.g - c1.g)).toBeGreaterThan(0.1);
  });
});
