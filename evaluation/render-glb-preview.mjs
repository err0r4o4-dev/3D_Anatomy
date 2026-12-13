import fs from 'node:fs';

const input = process.argv[2] ?? 'C:/Users/title/Downloads/skeletal_muscle_cell_anatomy.glb';
const output = process.argv[3] ?? 'evaluation/glb-check-preview-svg';
if (fs.existsSync(output)) throw new Error(`Refusing to overwrite existing output: ${output}`);

const bytes = fs.readFileSync(input);
if (bytes.toString('ascii', 0, 4) !== 'glTF') throw new Error('Invalid GLB magic');
if (bytes.readUInt32LE(4) !== 2) throw new Error('Unsupported GLB version');
const declaredLength = bytes.readUInt32LE(8);
if (declaredLength !== bytes.length) throw new Error('GLB length mismatch');

let offset = 12;
let json;
let bin;
while (offset < bytes.length) {
  const length = bytes.readUInt32LE(offset);
  const type = bytes.toString('ascii', offset + 4, offset + 8);
  const payload = bytes.subarray(offset + 8, offset + 8 + length);
  if (type === 'JSON') json = JSON.parse(payload.toString('utf8').trim());
  if (type === 'BIN\0') bin = payload;
  offset += 8 + length;
}
if (!json || !bin) throw new Error('Missing GLB JSON or BIN chunk');

const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function multiply(a, b) {
  const c = Array(16).fill(0);
  for (let col = 0; col < 4; col++) for (let row = 0; row < 4; row++) {
    for (let k = 0; k < 4; k++) c[col * 4 + row] += a[k * 4 + row] * b[col * 4 + k];
  }
  return c;
}
function nodeMatrix(node) {
  if (node.matrix) return node.matrix;
  const m = identity();
  const t = node.translation ?? [0, 0, 0];
  const s = node.scale ?? [1, 1, 1];
  m[0] = s[0]; m[5] = s[1]; m[10] = s[2];
  m[12] = t[0]; m[13] = t[1]; m[14] = t[2];
  return m;
}
function transform(m, p) {
  return [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
  ];
}
function accessorData(accessor) {
  const view = json.bufferViews[accessor.bufferView];
  const base = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const stride = view.byteStride ?? 4;
  return { base, stride, count: accessor.count, componentType: accessor.componentType };
}
function readIndex(data, index) {
  const at = data.base + index * (data.componentType === 5125 ? 4 : data.componentType === 5123 ? 2 : 1);
  if (data.componentType === 5125) return bin.readUInt32LE(at);
  if (data.componentType === 5123) return bin.readUInt16LE(at);
  return bin[at];
}

const instances = [];
function walk(nodeIndex, parent) {
  const node = json.nodes[nodeIndex];
  const world = multiply(parent, nodeMatrix(node));
  if (node.mesh !== undefined) instances.push({ name: node.name, mesh: node.mesh, world });
  for (const child of node.children ?? []) walk(child, world);
}
for (const root of json.scenes[json.scene ?? 0].nodes) walk(root, identity());

const colors = ['#235b89', '#af3746', '#2d7d55', '#965c23', '#644191'];
const rendered = [];
for (let instanceIndex = 0; instanceIndex < instances.length; instanceIndex++) {
  const instance = instances[instanceIndex];
  const primitive = json.meshes[instance.mesh].primitives[0];
  const position = accessorData(json.accessors[primitive.attributes.POSITION]);
  const indices = accessorData(json.accessors[primitive.indices]);
  const vertices = [];
  for (let i = 0; i < position.count; i++) {
    const at = position.base + i * position.stride;
    vertices.push(transform(instance.world, [bin.readFloatLE(at), bin.readFloatLE(at + 4), bin.readFloatLE(at + 8)]));
  }
  const lines = [];
  const step = 8;
  for (let i = 0; i + 2 < indices.count; i += 3 * step) {
    const a = vertices[readIndex(indices, i)];
    const b = vertices[readIndex(indices, i + 1)];
    const c = vertices[readIndex(indices, i + 2)];
    lines.push([a, b], [b, c], [c, a]);
  }
  rendered.push({ name: instance.name, color: colors[instanceIndex % colors.length], lines });
}

const points = rendered.flatMap((mesh) => mesh.lines.flat());
const minX = Math.min(...points.map((p) => p[0]));
const maxX = Math.max(...points.map((p) => p[0]));
const minZ = Math.min(...points.map((p) => p[2]));
const maxZ = Math.max(...points.map((p) => p[2]));
const width = 1400;
const height = 900;
const pad = 80;
const scale = Math.min((width - pad * 2) / Math.max(0.001, maxX - minX), (height - pad * 2) / Math.max(0.001, maxZ - minZ));
const cx = (minX + maxX) / 2;
const cz = (minZ + maxZ) / 2;
const project = (p) => [pad + (p[0] - cx) * scale, height / 2 - (p[2] - cz) * scale];
const lines = rendered.flatMap((mesh) => mesh.lines.map(([a, b]) => {
  const p = project(a); const q = project(b);
  return `<line x1="${p[0].toFixed(2)}" y1="${p[1].toFixed(2)}" x2="${q[0].toFixed(2)}" y2="${q[1].toFixed(2)}" stroke="${mesh.color}" stroke-width="0.7" opacity="0.62"/>`;
}));
const legend = rendered.map((mesh, index) => `<text x="20" y="${70 + index * 22}" fill="${mesh.color}" font-family="monospace" font-size="14">${index + 1}. ${mesh.name}</text>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="white"/><text x="20" y="28" font-family="monospace" font-size="16" fill="black">Skeletal Muscle Cell Anatomy | world X/Z wireframe</text><text x="20" y="50" font-family="monospace" font-size="12" fill="#555">Sampled every 8th triangle. Geometry preview only; no clinical validation.</text>${legend}${lines.join('')}</svg>`;
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(`${output}/preview-xz.svg`, svg, 'utf8');
fs.writeFileSync(`${output}/summary.json`, JSON.stringify({ input, bytes: bytes.length, meshInstances: rendered.length, sampledSegments: lines.length, license: json.asset?.extras?.license, limitations: ['Wireframe preview only', 'Sampled triangles', 'Scene scale is not physically calibrated'] }, null, 2));
console.log(`Preview written: ${output}/preview-xz.svg`);
