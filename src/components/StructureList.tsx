import { useMemo, useState } from 'react';
import { filterStructures, structureLabel, type Structure } from '../data/labels';
import { isVisible, type ViewAction, type ViewState } from '../three/selection';
import { TH } from '../i18n/th';

/** Accessible equivalent of the canvas: every selectable mesh is listed here. */
export function StructureList({
  structures,
  view,
  dispatch,
}: {
  structures: Structure[];
  view: ViewState;
  dispatch: (a: ViewAction) => void;
}) {
  const [query, setQuery] = useState('');
  const sorted = useMemo(
    () => [...structures].sort((a, b) => structureLabel(a).localeCompare(structureLabel(b), 'en')),
    [structures],
  );
  const shown = filterStructures(sorted, query);

  return (
    <aside className="panel structure-panel">
      <input
        type="search"
        className="search"
        aria-label={TH.search}
        placeholder={TH.search}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul className="structure-list" aria-label={TH.structures}>
        {shown.map((s) => {
          const label = structureLabel(s);
          const visible = isVisible(view, s.name);
          return (
            <li key={s.name} className={s.name === view.selected ? 'selected' : undefined}>
              <button
                type="button"
                className="structure-name"
                aria-pressed={s.name === view.selected}
                onClick={() => dispatch({ type: 'select', name: s.name })}
              >
                {label}
              </button>
              <button
                type="button"
                className="toggle"
                aria-label={`${visible ? TH.hide : TH.show} ${label}`}
                onClick={() => dispatch({ type: 'toggleHidden', name: s.name })}
              >
                {visible ? '◉' : '○'}
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
