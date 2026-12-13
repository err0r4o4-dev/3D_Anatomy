import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseObj } from '../lib/parse-obj.mjs';

const SAMPLE = `#
# The license for this database is specified in the Creative Commons Attribution-Share Alike 2.1 Japan. If you use data from this database, please be sure attribute this database as follows: "BodyParts3D".
# File ID : FJ0001
# Concept ID : FMA12345
# English name : Test muscle
# Bounds(mm): (-1.000000,-2.000000,-3.000000)-(4.000000,5.000000,6.000000)
#
g FJ0001
usemtl default
v 0 0 0
v 1 0 0
v 1 1 0
v 0 1 0
vn 0 0 1
vn 0 0 1
vn 0 0 1
vn 0 0 1
f 1//1 2//2 3//3
f 1//1 3//3 4//4
`;

test('reads BodyParts3D header fields', () => {
  const r = parseObj(SAMPLE);
  assert.equal(r.header.fileId, 'FJ0001');
  assert.equal(r.header.conceptId, 'FMA12345');
  assert.equal(r.header.englishName, 'Test muscle');
  assert.equal(r.header.license, 'Creative Commons Attribution-Share Alike 2.1 Japan');
  assert.deepEqual(r.header.boundsMm, { min: [-1, -2, -3], max: [4, 5, 6] });
});

test('builds indexed triangles with matching normals', () => {
  const r = parseObj(SAMPLE);
  assert.equal(r.positions.length, 4 * 3);
  assert.equal(r.normals.length, 4 * 3);
  assert.deepEqual(Array.from(r.indices), [0, 1, 2, 0, 2, 3]);
});

test('fan-triangulates polygons and splits differing v/vn pairs', () => {
  const r = parseObj('v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nvn 0 0 1\nvn 0 0 -1\nf 1//1 2//1 3//1 4//2\n');
  assert.equal(r.indices.length, 6);       // quad -> 2 triangles
  assert.equal(r.positions.length / 3, 4); // 4 unique (v,vn) pairs
  assert.deepEqual(Array.from(r.normals.slice(9, 12)), [0, 0, -1]);
});

test('supports faces without normals and negative indices', () => {
  const r = parseObj('v 0 0 0\nv 1 0 0\nv 0 1 0\nf -3 -2 -1\n');
  assert.equal(r.normals, null);
  assert.deepEqual(Array.from(r.indices), [0, 1, 2]);
});

test('rejects out-of-range indices', () => {
  assert.throws(() => parseObj('v 0 0 0\nf 1 2 3\n'), /out of range/);
});
