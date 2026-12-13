import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Document } from '@gltf-transform/core';
import { simplifyNodes } from '../lib/simplify-nodes.mjs';

// Bumpy grid: n x n quads (2n^2 triangles) with low-amplitude height noise so it is simplifiable.
function addGrid(doc, name, n) {
  const pos = [];
  for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) pos.push(x, y, 0.01 * Math.sin(x) * Math.cos(y));
  const idx = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = y * (n + 1) + x, b = a + 1, c = a + n + 1, d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  const buffer = doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
  const prim = doc
    .createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(pos)).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(idx)).setBuffer(buffer));
  const node = doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim));
  return node;
}

test('simplifies large nodes, skips small ones, and reports per-node ratios', async () => {
  const doc = new Document();
  const scene = doc.createScene();
  scene.addChild(addGrid(doc, 'FJ_BIG', 40));   // 3200 triangles
  scene.addChild(addGrid(doc, 'FJ_SMALL', 5));  // 50 triangles

  const report = await simplifyNodes(doc, { ratio: 0.25, error: 0.01, minTriangles: 100 });

  const big = report.find((r) => r.node === 'FJ_BIG');
  const small = report.find((r) => r.node === 'FJ_SMALL');
  assert.equal(big.trianglesBefore, 3200);
  assert.ok(big.trianglesAfter < big.trianglesBefore, 'big mesh should be reduced');
  assert.equal(big.skipped, false);
  assert.equal(small.trianglesBefore, 50);
  assert.equal(small.trianglesAfter, 50);
  assert.equal(small.skipped, true);
  assert.ok(typeof big.bboxMaxDelta === 'number' && big.bboxMaxDelta >= 0);
});
