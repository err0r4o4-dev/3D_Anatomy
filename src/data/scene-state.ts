import type { AssetEntry, SceneId } from './asset-manifest';

export type UnavailableReason = 'no-asset' | 'rights-blocked' | 'not-cleared-for-production';

/** Manifest-level resolution. Runtime states (loading / ready / error) are layered on top in the UI. */
export type ResolvedScene = { kind: 'loadable'; entry: AssetEntry } | { kind: 'unavailable'; reason: UnavailableReason };

export function resolveScene(scene: SceneId, manifest: readonly AssetEntry[], opts: { dev: boolean }): ResolvedScene {
  const entry = manifest.find((e) => e.scene === scene);
  if (!entry) return { kind: 'unavailable', reason: 'no-asset' };
  if (entry.rightsStatus === 'blocked') return { kind: 'unavailable', reason: 'rights-blocked' };
  if (entry.rightsStatus !== 'verified' && !opts.dev) return { kind: 'unavailable', reason: 'not-cleared-for-production' };
  return { kind: 'loadable', entry };
}
