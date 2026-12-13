import { describe, expect, it } from 'vitest';
import type { AssetEntry } from './asset-manifest';
import { resolveScene } from './scene-state';

const base: AssetEntry = {
  id: 'gross-muscle',
  scene: 'gross',
  file: '/local-assets/m.glb',
  sha256: 'A'.repeat(64),
  sourceSha256: 'B'.repeat(64),
  source: { url: 'https://example.org', creator: 'C', retrieved: '2026-12-14' },
  license: { id: 'X', attribution: 'Y' },
  rightsStatus: 'pending',
  species: 'Homo sapiens',
  provenanceType: 'reconstruction',
  scale: { unit: 'mm' },
  reviewStatus: 'unreviewed',
  nodeMapping: {},
};

describe('resolveScene', () => {
  it('is unavailable when the manifest has no asset for the scene', () => {
    expect(resolveScene('sarcomere', [base], { dev: true })).toEqual({ kind: 'unavailable', reason: 'no-asset' });
  });

  it('is unavailable when rights are blocked', () => {
    expect(resolveScene('gross', [{ ...base, rightsStatus: 'blocked' }], { dev: true })).toEqual({
      kind: 'unavailable',
      reason: 'rights-blocked',
    });
  });

  it('allows rights-pending local assets in dev only', () => {
    expect(resolveScene('gross', [base], { dev: true })).toEqual({ kind: 'loadable', entry: base });
    expect(resolveScene('gross', [base], { dev: false })).toEqual({
      kind: 'unavailable',
      reason: 'not-cleared-for-production',
    });
  });

  it('loads verified assets in production', () => {
    const verified = { ...base, file: '/assets/gross/m.glb', rightsStatus: 'verified' as const };
    expect(resolveScene('gross', [verified], { dev: false })).toEqual({ kind: 'loadable', entry: verified });
  });
});
