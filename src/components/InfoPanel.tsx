import { structureLabel, type Structure } from '../data/labels';
import type { ViewAction } from '../three/selection';
import type { UnavailableReason } from '../data/scene-state';
import { TH } from '../i18n/th';

export function InfoPanel({
  structure,
  dispatch,
  drillDownBlockedBy,
}: {
  structure: Structure | null;
  dispatch: (a: ViewAction) => void;
  /** Reason the next scale is unavailable; drill-down stays disabled while set. */
  drillDownBlockedBy: UnavailableReason | null;
}) {
  return (
    <aside className="panel info-panel" aria-live="polite">
      {structure ? (
        <>
          <h2 lang="en">{structureLabel(structure)}</h2>
          <p className="muted">{TH.noThaiTerm}</p>
          <dl>
            <dt>{TH.nodeId}</dt>
            <dd>{structure.name}</dd>
          </dl>
          <p className="muted small">{TH.nameSource}</p>
          <div className="actions">
            <button type="button" onClick={() => dispatch({ type: 'isolate', names: [structure.name] })}>
              {TH.isolate}
            </button>
            <button type="button" onClick={() => dispatch({ type: 'toggleHidden', name: structure.name })}>
              {TH.hide}
            </button>
            <button type="button" disabled={drillDownBlockedBy !== null}>
              {TH.drillDown}
            </button>
          </div>
          {drillDownBlockedBy && <p className="muted small">{TH.unavailable[drillDownBlockedBy]}</p>}
        </>
      ) : (
        <p className="muted">{TH.selectPrompt}</p>
      )}
      <button type="button" className="secondary" onClick={() => dispatch({ type: 'showAll' })}>
        {TH.showAll}
      </button>
    </aside>
  );
}
