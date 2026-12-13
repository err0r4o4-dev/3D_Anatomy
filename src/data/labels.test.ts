import { describe, expect, it } from 'vitest';
import { structureLabel, filterStructures, type Structure } from './labels';
import { TH } from '../i18n/th';

describe('structureLabel', () => {
  it('uses the source English name when present', () => {
    expect(structureLabel({ name: 'FJ1', englishName: 'Right gracilis' })).toBe('Right gracilis');
  });

  it('never invents a label for unnamed nodes', () => {
    expect(structureLabel({ name: 'FJ1547', englishName: '' })).toBe(TH.unnamed);
    expect(structureLabel({ name: 'FJ1547', englishName: null })).toBe(TH.unnamed);
  });
});

describe('filterStructures', () => {
  const list: Structure[] = [
    { name: 'FJ1', englishName: 'Right gracilis' },
    { name: 'FJ2', englishName: 'Left gracilis' },
    { name: 'FJ3', englishName: 'Right tibialis anterior' },
  ];

  it('matches English name or FJ id, case-insensitively', () => {
    expect(filterStructures(list, 'GRACILIS').map((s) => s.name)).toEqual(['FJ1', 'FJ2']);
    expect(filterStructures(list, 'fj3').map((s) => s.name)).toEqual(['FJ3']);
    expect(filterStructures(list, '  ')).toHaveLength(3);
  });
});
