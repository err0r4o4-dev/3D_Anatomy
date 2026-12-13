import { describe, expect, it } from 'vitest';
import { initialView, isVisible, viewReducer } from './selection';

describe('viewReducer', () => {
  it('selects and clears a structure', () => {
    const s = viewReducer(initialView, { type: 'select', name: 'FJ1' });
    expect(s.selected).toBe('FJ1');
    expect(viewReducer(s, { type: 'select', name: null }).selected).toBeNull();
  });

  it('toggles hidden structures', () => {
    const hidden = viewReducer(initialView, { type: 'toggleHidden', name: 'FJ1' });
    expect(isVisible(hidden, 'FJ1')).toBe(false);
    expect(isVisible(viewReducer(hidden, { type: 'toggleHidden', name: 'FJ1' }), 'FJ1')).toBe(true);
  });

  it('hiding the selected structure clears the selection', () => {
    const s = viewReducer(viewReducer(initialView, { type: 'select', name: 'FJ1' }), { type: 'toggleHidden', name: 'FJ1' });
    expect(s.selected).toBeNull();
  });

  it('isolates a set and restores everything with showAll', () => {
    const iso = viewReducer(initialView, { type: 'isolate', names: ['FJ1'] });
    expect(isVisible(iso, 'FJ1')).toBe(true);
    expect(isVisible(iso, 'FJ2')).toBe(false);
    const all = viewReducer(viewReducer(iso, { type: 'toggleHidden', name: 'FJ1' }), { type: 'showAll' });
    expect(isVisible(all, 'FJ1')).toBe(true);
    expect(isVisible(all, 'FJ2')).toBe(true);
  });
});
