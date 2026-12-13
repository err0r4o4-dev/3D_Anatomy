import { Component, Suspense, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { GrossModel } from './GrossModel';
import type { ViewAction, ViewState } from '../../three/selection';
import type { Structure } from '../../data/labels';

interface Props {
  url: string;
  view: ViewState;
  dispatch: (a: ViewAction) => void;
  onLoaded: (structures: Structure[]) => void;
}

export function SceneCanvas({ url, view, dispatch, onLoaded }: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ fov: 30, position: [0, 1, 4] }}
      onPointerMissed={() => dispatch({ type: 'select', name: null })}
    >
      <color attach="background" args={['#0f1419']} />
      <hemisphereLight args={['#ffffff', '#334455', 1.2]} />
      <directionalLight position={[1, 2, 3]} intensity={2.2} />
      <Suspense fallback={null}>
        <GrossModel url={url} view={view} dispatch={dispatch} onLoaded={onLoaded} />
      </Suspense>
      <OrbitControls makeDefault enableDamping={false} />
    </Canvas>
  );
}

/** Maps any load/render failure to the explicit error state with Retry. */
export class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: () => void; fallback: (reset: () => void) => ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? this.props.fallback(() => this.setState({ failed: false })) : this.props.children;
  }
}
