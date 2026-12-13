// Per-node mesh simplification with an auditable report.
// Simplification changes anatomy: every node gets a before/after triangle count and the
// largest bounding-box shift (in source units) so reviewers can see what changed.
import { weld, simplifyPrimitive } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';

function triangleCount(prim) {
  const idx = prim.getIndices();
  return (idx ? idx.getCount() : prim.getAttribute('POSITION').getCount()) / 3;
}

function bounds(prim) {
  const pos = prim.getAttribute('POSITION');
  return { min: pos.getMin([]), max: pos.getMax([]) };
}

/**
 * @param {import('@gltf-transform/core').Document} doc
 * @param {{ ratio: number, error: number, minTriangles: number }} opts
 *   ratio: target fraction of vertices to keep; error: limit as a fraction of each mesh's radius;
 *   minTriangles: nodes below this size are left untouched (keeps small structures intact).
 */
export async function simplifyNodes(doc, { ratio, error, minTriangles }) {
  await MeshoptSimplifier.ready;
  await doc.transform(weld());

  const report = [];
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const prims = mesh.listPrimitives();
    const before = prims.reduce((n, p) => n + triangleCount(p), 0);
    const bboxBefore = prims.map(bounds);
    const skipped = before < minTriangles;
    if (!skipped) for (const p of prims) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio, error });
    const after = prims.reduce((n, p) => n + triangleCount(p), 0);
    let bboxMaxDelta = 0;
    prims.forEach((p, i) => {
      const b = bounds(p);
      for (let k = 0; k < 3; k++) {
        bboxMaxDelta = Math.max(bboxMaxDelta, Math.abs(b.min[k] - bboxBefore[i].min[k]), Math.abs(b.max[k] - bboxBefore[i].max[k]));
      }
    });
    report.push({
      node: node.getName(),
      trianglesBefore: before,
      trianglesAfter: after,
      keptRatio: before ? +(after / before).toFixed(4) : 1,
      skipped,
      bboxMaxDelta: +bboxMaxDelta.toFixed(4),
    });
  }
  return report;
}
