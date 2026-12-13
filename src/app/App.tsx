import { useCallback, useMemo, useReducer, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { MANIFEST } from '../data/asset-manifest';
import { resolveScene } from '../data/scene-state';
import type { Structure } from '../data/labels';
import { initialView, viewReducer } from '../three/selection';
import { SceneCanvas, SceneErrorBoundary } from '../scenes/gross/SceneCanvas';
import { SceneStatus } from '../components/SceneStatus';
import { StructureList } from '../components/StructureList';
import { InfoPanel } from '../components/InfoPanel';
import { TH } from '../i18n/th';

type Phase = 'loading' | 'ready' | 'error';

export function App() {
  const dev = import.meta.env.DEV;
  const resolved = useMemo(() => resolveScene('gross', MANIFEST, { dev }), [dev]);
  const next = useMemo(() => resolveScene('fiber', MANIFEST, { dev }), [dev]);
  const [view, dispatch] = useReducer(viewReducer, initialView);
  const [structures, setStructures] = useState<Structure[]>([]);
  const [phase, setPhase] = useState<Phase>('loading');
  const [attempt, setAttempt] = useState(0);

  const onLoaded = useCallback((s: Structure[]) => {
    setStructures(s);
    setPhase('ready');
  }, []);
  const selected = structures.find((s) => s.name === view.selected) ?? null;
  const sceneState = resolved.kind === 'unavailable' ? 'unavailable' : phase;

  return (
    <div className="app">
      <header className="topbar">
        <h1>{TH.appTitle}</h1>
        <nav aria-label={TH.scaleNav} className="breadcrumb">
          <ol>
            <li>{TH.levels.body}</li>
            <li aria-current="page">{TH.levels.gross}</li>
          </ol>
        </nav>
      </header>

      <StructureList structures={structures} view={view} dispatch={dispatch} />

      <main className="stage" data-scene-state={sceneState}>
        {resolved.kind === 'unavailable' ? (
          <div className="overlay" role="status">
            <p>{TH.unavailable[resolved.reason]}</p>
          </div>
        ) : (
          <>
            <SceneErrorBoundary
              key={attempt}
              onError={() => setPhase('error')}
              fallback={() => (
                <div className="overlay" role="alert">
                  <p>{TH.loadError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      useGLTF.clear(resolved.entry.file);
                      setPhase('loading');
                      setAttempt((n) => n + 1);
                    }}
                  >
                    {TH.retry}
                  </button>
                </div>
              )}
            >
              <SceneCanvas url={resolved.entry.file} view={view} dispatch={dispatch} onLoaded={onLoaded} />
            </SceneErrorBoundary>
            {phase === 'loading' && (
              <div className="overlay" role="status">
                <p>{TH.loading}</p>
              </div>
            )}
            <SceneStatus entry={resolved.entry} />
          </>
        )}
      </main>

      <InfoPanel
        structure={selected}
        dispatch={dispatch}
        drillDownBlockedBy={next.kind === 'unavailable' ? next.reason : null}
      />

      <footer className="footer">
        <span>{TH.footerDisclaimer}</span>
        {resolved.kind === 'loadable' && <span className="muted">{resolved.entry.license.attribution}</span>}
      </footer>
    </div>
  );
}
