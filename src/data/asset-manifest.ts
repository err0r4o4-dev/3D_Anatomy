// Asset manifest: the ONLY way a model enters the app.
// Gate rules (AGENTS.md): files under /assets/ (public, shipped) must have rightsStatus "verified".
// Rights-pending evaluation files live under /local-assets/ (git-ignored, dev server only).

export type SceneId = 'gross' | 'fiber' | 'myofibril' | 'sarcomere';

export interface AssetEntry {
  id: string;
  scene: SceneId;
  file: string;
  sha256: string;
  sourceSha256: string;
  source: { url: string; creator: string; retrieved: string };
  license: { id: string; attribution: string };
  rightsStatus: 'verified' | 'pending' | 'blocked';
  species: string;
  provenanceType: 'measured' | 'reconstruction' | 'schematic';
  scale: { unit: 'mm' | 'um' | 'nm' } | 'schematic-not-to-scale';
  reviewStatus: 'reviewed' | 'unreviewed';
  /** node name -> term key (term dictionary). Empty until a reviewed mapping exists. */
  nodeMapping: Record<string, string>;
}

const HEX64 = /^[0-9A-Fa-f]{64}$/;

export function validateEntry(e: AssetEntry): string[] {
  const errors: string[] = [];
  const required: [string, string][] = [
    ['id', e.id],
    ['file', e.file],
    ['source.url', e.source.url],
    ['source.creator', e.source.creator],
    ['source.retrieved', e.source.retrieved],
    ['license.id', e.license.id],
    ['license.attribution', e.license.attribution],
    ['species', e.species],
  ];
  for (const [name, value] of required) if (!value?.trim()) errors.push(`${name} is required`);
  if (!HEX64.test(e.sha256)) errors.push('sha256 must be 64 hex chars');
  if (!HEX64.test(e.sourceSha256)) errors.push('sourceSha256 must be 64 hex chars');

  if (e.file.startsWith('/assets/')) {
    if (e.rightsStatus !== 'verified') errors.push('public asset requires rightsStatus "verified"');
  } else if (!e.file.startsWith('/local-assets/')) {
    errors.push('file must be under /assets/ or /local-assets/');
  }
  return errors;
}

export const MANIFEST: AssetEntry[] = [
  {
    id: 'gross-muscle-bp3d-isa-r025',
    scene: 'gross',
    // Built by scripts/assets (FMA5022 subtree, simplify r025, meshopt). See TODO.md 2026-12-14 entries.
    file: '/local-assets/bp3d-muscle-r025.glb',
    sha256: '1131A0BC48022B14322468AF7362A41106C09AE398182DFFC9883B2B97415EDB',
    sourceSha256: '40665852C49F218326590E204DB91064A1ECFC3C6F8CBD7BBBCAAC62C7CD409E',
    source: {
      url: 'https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_BP3D_4.0_obj_99.zip',
      creator: 'The Database Center for Life Science (DBCLS)',
      retrieved: 'before 2026-11-10 (exact date not recorded)',
    },
    license: {
      id: 'UNRESOLVED: CC-BY-SA-2.1-JP (OBJ headers) vs CC-BY-4.0 (DBCLS website)',
      attribution:
        'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution-Share Alike 2.1 Japan',
    },
    rightsStatus: 'pending',
    species: 'Homo sapiens',
    provenanceType: 'reconstruction',
    scale: { unit: 'mm' },
    reviewStatus: 'unreviewed',
    nodeMapping: {},
  },
];
