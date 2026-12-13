// Builds a GLB from a directory of BodyParts3D OBJ element files.
// One node + mesh per FJ file (node name = FJ ID). Source coordinates stay in mm; a root node
// converts to glTF conventions (scale 0.001 -> metres, -90deg about X -> Z-up to Y-up).
// Outputs: <name>-raw.glb (no compression), <name>-meshopt.glb (EXT_meshopt_compression), summary.json.
//
// Usage: node scripts/assets/build-bp3d-glb.mjs <objDir> <outDir> <name>
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, weld, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { parseObj } from './lib/parse-obj.mjs';

const [objDir, outDir, name] = process.argv.slice(2);
if (!objDir || !outDir || !name) throw new Error('Usage: build-bp3d-glb.mjs <objDir> <outDir> <name>');
const rawPath = path.join(outDir, `${name}-raw.glb`);
const optPath = path.join(outDir, `${name}-meshopt.glb`);
const summaryPath = path.join(outDir, `${name}-summary.json`);
for (const p of [rawPath, optPath, summaryPath]) {
  if (fs.existsSync(p)) throw new Error(`Refusing to overwrite existing output: ${p}`);
}

const files = fs.readdirSync(objDir).filter((f) => f.toLowerCase().endsWith('.obj')).sort();
if (files.length === 0) throw new Error(`No OBJ files in ${objDir}`);

const doc = new Document();
const buffer = doc.createBuffer();
const licenses = new Set();
const material = doc
  .createMaterial('muscle_unreviewed')
  .setBaseColorFactor([0.72, 0.36, 0.33, 1])
  .setMetallicFactor(0)
  .setRoughnessFactor(0.65);
const root = doc
  .createNode('BP3D_root_mm_zup')
  .setScale([0.001, 0.001, 0.001])
  .setRotation([-Math.SQRT1_2, 0, 0, Math.SQRT1_2]);
doc.createScene(name).addChild(root);

let sourceVertices = 0;
let sourceTriangles = 0;
for (const file of files) {
  const { header, positions, normals, indices } = parseObj(fs.readFileSync(path.join(objDir, file), 'utf8'));
  const id = path.basename(file, path.extname(file));
  if (header.fileId && header.fileId !== id) throw new Error(`${file}: header File ID ${header.fileId} != file name`);
  if (header.license) licenses.add(header.license);
  sourceVertices += positions.length / 3;
  sourceTriangles += indices.length / 3;

  const prim = doc
    .createPrimitive()
    .setMaterial(material)
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(positions).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(indices).setBuffer(buffer));
  if (normals) prim.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(normals).setBuffer(buffer));
  const node = doc
    .createNode(id)
    .setMesh(doc.createMesh(id).addPrimitive(prim))
    .setExtras({ fjId: id, representativeConcept: header.conceptId ?? null, englishName: header.englishName ?? null, boundsMm: header.boundsMm ?? null });
  root.addChild(node);
}

const licenseList = [...licenses];
doc.getRoot().getAsset().copyright =
  `BodyParts3D, (c) The Database Center for Life Science. License stated in OBJ headers: ${licenseList.join(' / ') || 'not stated'}. ` +
  'DBCLS website states CC BY 4.0; discrepancy unresolved. Evaluation build, not accepted for distribution.';

await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

fs.mkdirSync(outDir, { recursive: true });
await io.write(rawPath, doc);
await doc.transform(dedup(), weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(optPath, doc);

// Validate with the Khronos validator already installed for Phase 0.
const require = createRequire(import.meta.url);
const validator = require(path.resolve('evaluation/gltf-tools/node_modules/gltf-validator'));
async function validate(p) {
  const r = await validator.validateBytes(new Uint8Array(fs.readFileSync(p)), { maxIssues: 50 });
  return {
    errors: r.issues.numErrors,
    warnings: r.issues.numWarnings,
    infos: r.issues.numInfos,
    hints: r.issues.numHints,
    messages: [...new Set(r.issues.messages.map((m) => `${m.code}: ${m.message}`))].slice(0, 10),
  };
}
const sha256 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase();
const optimized = await io.read(optPath);
const meshNodes = optimized.getRoot().listNodes().filter((n) => n.getMesh()).length;

const summary = {
  name,
  generatedAt: new Date().toISOString(),
  sourceObjDir: objDir,
  objFiles: files.length,
  sourceVertices,
  sourceTriangles,
  meshNodesInOptimized: meshNodes,
  licenseInObjHeaders: licenseList,
  transform: 'root node: scale 0.001 (mm -> m), rotation -90deg about X (BodyParts3D Z-up -> glTF Y-up)',
  outputs: {
    raw: { file: path.basename(rawPath), bytes: fs.statSync(rawPath).size, sha256: sha256(rawPath), validation: await validate(rawPath) },
    meshopt: { file: path.basename(optPath), bytes: fs.statSync(optPath).size, sha256: sha256(optPath), validation: await validate(optPath) },
  },
  status: 'Evaluation build only. Not accepted: license discrepancy and anatomy review open; no shaded/browser check yet.',
};
fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify({ objFiles: files.length, meshNodes, raw: summary.outputs.raw.bytes, meshopt: summary.outputs.meshopt.bytes }, null, 0));
