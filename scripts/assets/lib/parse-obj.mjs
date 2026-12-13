// Minimal Wavefront OBJ parser for BodyParts3D element files.
// Supports v / vn / f (v, v/vt, v//vn, v/vt/vn), negative indices and polygon fan triangulation.
// Texture coordinates are ignored (BodyParts3D files carry none).

const HEADER_PATTERNS = {
  fileId: /^#\s*File ID\s*:\s*(.+)$/,
  conceptId: /^#\s*Concept ID\s*:\s*(.+)$/,
  englishName: /^#\s*English name\s*:\s*(.+)$/,
};
const LICENSE_PATTERN = /license for this database is specified in the (.+?)\. If you use/;
const BOUNDS_PATTERN = /^#\s*Bounds\(mm\)\s*:\s*\(([^)]*)\)-\(([^)]*)\)/;

function toVec(text) {
  return text.split(',').map((s) => Number(s.trim()));
}

export function parseObj(text) {
  const header = {};
  const srcPositions = [];
  const srcNormals = [];
  const positions = [];
  const normals = [];
  const indices = [];
  const vertexKeys = new Map();
  let anyNormal = false;

  const resolve = (raw, count, kind, lineNo) => {
    const n = Number(raw);
    const idx = n < 0 ? count + n : n - 1;
    if (!Number.isInteger(n) || n === 0 || idx < 0 || idx >= count) {
      throw new Error(`OBJ line ${lineNo}: ${kind} index ${raw} out of range (count ${count})`);
    }
    return idx;
  };

  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (line.startsWith('#')) {
      for (const [key, re] of Object.entries(HEADER_PATTERNS)) {
        const m = line.match(re);
        if (m) header[key] = m[1].trim();
      }
      const lic = line.match(LICENSE_PATTERN);
      if (lic && !header.license) header.license = lic[1].trim();
      const b = line.match(BOUNDS_PATTERN);
      if (b) header.boundsMm = { min: toVec(b[1]), max: toVec(b[2]) };
      continue;
    }

    const parts = line.split(/\s+/);
    const tag = parts[0];
    if (tag === 'v') {
      srcPositions.push([Number(parts[1]), Number(parts[2]), Number(parts[3])]);
    } else if (tag === 'vn') {
      srcNormals.push([Number(parts[1]), Number(parts[2]), Number(parts[3])]);
    } else if (tag === 'f') {
      const corner = parts.slice(1).map((token) => {
        const [v, , vn] = token.split('/');
        const vi = resolve(v, srcPositions.length, 'vertex', i + 1);
        const ni = vn ? resolve(vn, srcNormals.length, 'normal', i + 1) : -1;
        const key = `${vi}/${ni}`;
        let out = vertexKeys.get(key);
        if (out === undefined) {
          out = positions.length / 3;
          vertexKeys.set(key, out);
          positions.push(...srcPositions[vi]);
          if (ni >= 0) {
            anyNormal = true;
            normals.push(...srcNormals[ni]);
          } else {
            normals.push(0, 0, 0);
          }
        }
        return out;
      });
      if (corner.length < 3) throw new Error(`OBJ line ${i + 1}: face has fewer than 3 vertices`);
      for (let k = 1; k + 1 < corner.length; k++) indices.push(corner[0], corner[k], corner[k + 1]);
    }
  }

  return {
    header,
    positions: new Float32Array(positions),
    normals: anyNormal ? new Float32Array(normals) : null,
    indices: new Uint32Array(indices),
  };
}
