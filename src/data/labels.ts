import { TH } from '../i18n/th';

/** A selectable structure: node name (FJ id) plus the English name from the source file header. */
export interface Structure {
  name: string;
  englishName: string | null;
}

export function structureLabel(s: Structure): string {
  return s.englishName?.trim() ? s.englishName.trim() : TH.unnamed;
}

export function filterStructures(list: readonly Structure[], query: string): Structure[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...list];
  return list.filter((s) => s.name.toLowerCase().includes(q) || (s.englishName ?? '').toLowerCase().includes(q));
}
