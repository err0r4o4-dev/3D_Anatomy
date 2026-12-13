// Simplifies a (raw, uncompressed) BodyParts3D GLB per node, then meshopt-compresses it.
// Writes <name>.glb and <name>-summary.json (per-node triangle counts and bbox shift in mm).
//
// Usage: node scripts/assets/simplify-glb.mjs <input.glb> <outDir> <name> <ratio> <error> <minTriangles>
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { simplifyNodes } from './lib/simplify-nodes.mjs';

const [input, outDir, name, ratioArg, errorArg, minArg] = process.argv.slice(2);
if (!input || !outDir || !name || !ratioArg || !errorArg || !minArg) {
  throw new Error('Usage: simplify-glb.mjs <input.glb> <outDir> <name> <ratio> <error> <minTriangles>');
}
const opts = { ratio: Number(ratioArg), error: Number(errorArg), minTriangles: Number(minArg) };
const outPath = path.join(outDir, `${name}.glb`);
const summaryPath = path.join(outDir, `${name}-summary.json`);
for (const p of [outPath, summaryPath]) if (fs.existsSync(p)) throw new Error(`Refusing to overwrite existing output: ${p}`);

await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

const doc = await io.read(input);
const report = await simplifyNodes(doc, opts);
await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
fs.mkdirSync(outDir, { recursive: true });
await io.write(outPath, doc);

const require = createRequire(import.meta.url);
const validator = require(path.resolve('evaluation/gltf-tools/node_modules/gltf-validator'));
const bytes = fs.readFileSync(outPath);
const v = await validator.validateBytes(new Uint8Array(bytes), { maxIssues: 50 });

const extrasByNode = new Map(doc.getRoot().listNodes().map((n) => [n.getName(), n.getExtras()]));
const before = report.reduce((n, r) => n + r.trianglesBefore, 0);
const after = report.reduce((n, r) => n + r.trianglesAfter, 0);
const worst = [...report]
  .sort((a, b) => b.bboxMaxDelta - a.bboxMaxDelta)
  .slice(0, 10)
  .map((r) => ({ ...r, englishName: extrasByNode.get(r.node)?.englishName ?? null }));

const summary = {
  name,
  input: path.basename(input),
  options: opts,
  optionsMeaning: 'ratio = target fraction of vertices kept; error = limit as fraction of each mesh radius; nodes under minTriangles untouched',
  nodes: report.length,
  nodesSkipped: report.filter((r) => r.skipped).length,
  trianglesBefore: before,
  trianglesAfter: after,
  keptRatioOverall: +(after / before).toFixed(4),
  bboxMaxDeltaMm: Math.max(...report.map((r) => r.bboxMaxDelta)),
  worstBboxDeltaNodes: worst,
  output: { file: path.basename(outPath), bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase() },
  validation: { errors: v.issues.numErrors, warnings: v.issues.numWarnings, infos: v.issues.numInfos },
  perNode: report,
  status: 'Evaluation build only. Simplification alters geometry; requires anatomy review before any use.',
};
fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify({ name, before, after, kept: summary.keptRatioOverall, bytes: bytes.length, bboxMaxDeltaMm: summary.bboxMaxDeltaMm, errors: v.issues.numErrors, warnings: v.issues.numWarnings }));
