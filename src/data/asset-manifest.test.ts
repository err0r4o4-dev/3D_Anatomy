// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { MANIFEST, validateEntry, type AssetEntry } from './asset-manifest';

const valid: AssetEntry = {
  id: 'test',
  scene: 'gross',
  file: '/assets/gross/test.glb',
  sha256: 'A'.repeat(64),
  sourceSha256: 'B'.repeat(64),
  source: { url: 'https://example.org', creator: 'Someone', retrieved: '2026-12-14' },
  license: { id: 'CC-BY-4.0', attribution: 'Someone, CC BY 4.0' },
  rightsStatus: 'verified',
  species: 'Homo sapiens',
  provenanceType: 'reconstruction',
  scale: { unit: 'mm' },
  reviewStatus: 'unreviewed',
  nodeMapping: {},
};

describe('validateEntry', () => {
  it('accepts a complete verified public asset', () => {
    expect(validateEntry(valid)).toEqual([]);
  });

  it('rejects public assets whose rights are not verified', () => {
    expect(validateEntry({ ...valid, rightsStatus: 'pending' })).toContain('public asset requires rightsStatus "verified"');
  });

  it('allows rights-pending assets only under /local-assets/', () => {
    expect(validateEntry({ ...valid, file: '/local-assets/x.glb', rightsStatus: 'pending' })).toEqual([]);
    expect(validateEntry({ ...valid, file: '/models/x.glb' })).toContain('file must be under /assets/ or /local-assets/');
  });

  it('requires hashes, source and license fields', () => {
    const errors = validateEntry({
      ...valid,
      sha256: 'abc',
      source: { url: '', creator: '', retrieved: '' },
      license: { id: '', attribution: '' },
    });
    expect(errors).toEqual(
      expect.arrayContaining(['sha256 must be 64 hex chars', 'source.url is required', 'license.attribution is required']),
    );
  });
});

describe('MANIFEST', () => {
  it('has only valid entries with unique ids', () => {
    for (const e of MANIFEST) expect(validateEntry(e), e.id).toEqual([]);
    expect(new Set(MANIFEST.map((e) => e.id)).size).toBe(MANIFEST.length);
  });

  it('lists every GLB in public/assets as a verified entry', () => {
    const root = path.resolve(__dirname, '../../public/assets');
    const files: string[] = [];
    const walk = (dir: string) => {
      if (!fs.existsSync(dir)) return;
      for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, f.name);
        if (f.isDirectory()) walk(p);
        else if (f.name.endsWith('.glb')) files.push('/assets/' + path.relative(root, p).split(path.sep).join('/'));
      }
    };
    walk(root);
    for (const file of files) {
      const entry = MANIFEST.find((e) => e.file === file);
      expect(entry, `${file} missing from manifest`).toBeDefined();
      expect(entry?.rightsStatus).toBe('verified');
    }
  });
});
