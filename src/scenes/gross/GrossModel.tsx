import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { applyView, buildBatch, visibleCount } from '../../three/batch';
import type { ViewAction, ViewState } from '../../three/selection';
import type { Structure } from '../../data/labels';

interface Props {
  url: string;
  view: ViewState;
  dispatch: (a: ViewAction) => void;
  onLoaded: (structures: Structure[]) => void;
}

type Controls = { target: THREE.Vector3; update: () => void };

const pendingDispose = new WeakMap<object, ReturnType<typeof setTimeout>>();

export function GrossModel({ url, view, dispatch, onLoaded }: Props) {
  // useDraco=false: no Draco decoder is fetched from a CDN. Meshopt decoding is bundled.
  const gltf = useGLTF(url, false, true);
  const invalidate = useThree((s) => s.invalidate);
  const get = useThree((s) => s.get);
  const controlsReady = useThree((s) => s.controls !== null);

  const { batch, structures, box } = useMemo(() => {
    gltf.scene.updateMatrixWorld(true);
    const meshes: THREE.Mesh[] = [];
    gltf.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
    });
    const box = new THREE.Box3();
    meshes.forEach((m) => box.expandByObject(m));
    const structures: Structure[] = meshes.map((m) => ({
      name: m.name,
      englishName: (m.userData.englishName as string | null | undefined) ?? null,
    }));
    return { batch: buildBatch(meshes), structures, box };
  }, [gltf]);

  useEffect(() => onLoaded(structures), [structures, onLoaded]);

  // Dispose GPU resources on real unmount. React StrictMode (dev) runs cleanup and then re-mounts
  // the same memoized batch synchronously, so disposal is deferred one task and cancelled on re-mount.
  useEffect(() => {
    const pending = pendingDispose.get(batch);
    if (pending !== undefined) {
      clearTimeout(pending);
      pendingDispose.delete(batch);
    }
    return () => {
      pendingDispose.set(
        batch,
        setTimeout(() => {
          pendingDispose.delete(batch);
          batch.mesh.dispose();
          (batch.mesh.material as THREE.Material).dispose();
        }, 0),
      );
    };
  }, [batch]);

  // Frame the whole model once (three.js objects are read from the store, not from hook values).
  useEffect(() => {
    const { camera } = get();
    const controls = get().controls as unknown as Controls | null;
    const center = box.getCenter(new THREE.Vector3());
    const radius = box.getSize(new THREE.Vector3()).length() / 2;
    const fov = THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov ?? 30);
    const dist = (radius / Math.sin(fov / 2)) * 1.2; // margin so the status chips do not cover the feet
    camera.position.set(center.x, center.y, center.z + dist);
    camera.near = dist / 100;
    camera.far = dist * 10;
    camera.updateProjectionMatrix();
    if (controls) {
      controls.target.copy(center);
      controls.update();
    }
    invalidate();
  }, [box, get, controlsReady, invalidate]);

  useEffect(() => {
    applyView(batch, view);
    invalidate();
  }, [batch, view, invalidate]);

  // Dev-only debug hook used by Playwright (render stats are from the previous frame).
  useFrame((state) => {
    if (!import.meta.env.DEV) return;
    (window as unknown as { __anatomy: object }).__anatomy = {
      drawCalls: state.gl.info.render.calls,
      visibleCount: visibleCount(batch),
      selected: view.selected,
      total: batch.idToName.length,
    };
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const id = (e as unknown as { batchId?: number }).batchId;
    const name = id === undefined ? undefined : batch.idToName[id];
    if (name) dispatch({ type: 'select', name });
  };

  return <primitive object={batch.mesh} onClick={onClick} />;
}
