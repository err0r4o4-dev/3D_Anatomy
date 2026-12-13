---
name: building-r3f-anatomy-scenes
description: Use when implementing or changing the 3D Anatomy viewer with React Three Fiber - scenes, GLB loading, selection, isolation, hide/show, camera, scale transitions between scenes, loading/unavailable/error states, or 3D rendering performance on desktop and mobile.
---

# Building R3F Anatomy Scenes

## Overview

Each scale is an independent scene driven by the asset manifest. The viewer renders only what the manifest admits and renders an explicit state for everything else. Read DESIGN.md for the UX contract. **REQUIRED:** use superpowers:test-driven-development.

## Scene contract

```tsx
// Every scene resolves to exactly one of these. No silent fallback geometry.
type SceneState =
  | { kind: "loading" }
  | { kind: "ready"; entry: AssetEntry }           // shows status chip from entry.reviewStatus
  | { kind: "unavailable"; reason: string }        // no accepted asset; back action only
  | { kind: "error"; error: Error; retry: () => void };
```

- Wrap `useGLTF` scenes in `<Suspense>` + an error boundary that maps to `error` with Retry.
- If `entry.provenanceType === "schematic"`, render the schematic disclaimer banner (exact text in DESIGN.md).
- `SceneStatus` (source · scale · review) is always rendered and cannot be turned off by props.

## Selection and isolation

- Select by node name → `nodeMapping` → term key. If a node has no mapping, it is selectable but labelled "ไม่มีชื่อที่ตรวจสอบแล้ว". Never invent a label.
- Keep selection/visibility in one store (React state or a small zustand store, if approved), keyed by term key. The 3D canvas and the structure tree both read from it, so they cannot drift.
- Highlight with emissive tint + outline (drei `<Outlines>` or postprocessing if approved). Do not mutate shared materials; clone per highlighted mesh, or use an overlay.
- Isolation ghosts the others (opacity ≈0.1, `depthWrite=false`) or hides them, and it is reversible.

## Transitions

- Drill-down is available only when the manifest has a target scene for the selected term.
- Push `{scene, selection, camera}` onto a history stack. Back restores all three.
- Respect `prefers-reduced-motion` (instant cut).

## Performance

- Measure before claiming anything: record the device, browser, load time, draw calls (`renderer.info`), and FPS in the report.
- Draw calls: batch single-material scenes into one `THREE.BatchedMesh` at load. Keep the GLB node-per-structure. Map instance id ↔ node name, and use `setVisibleAt`/`setColorAt` for hide/isolate/highlight and `hit.batchId` for picking. Dequantize meshopt/KHR_mesh_quantization attributes to Float32 first, because BatchedMesh copies the first geometry's array type. Reference implementation: `evaluation/viewer/index.html` (`?batch=1`).
- Lazy-load each scene (`React.lazy` + per-scene GLB). Preload only the likely next scene.
- Use `frameloop="demand"` with `invalidate()` on interaction so idle scenes use no GPU.
- Dispose of geometries and materials on scene unmount, and check that the `renderer.info.memory` counts fall.

## Testing

| Layer | What |
| --- | --- |
| Vitest | Manifest → SceneState mapping; selection store; history stack; unmapped node label |
| RTL | Status chip + disclaimer present per state; disabled drill-down reason |
| Playwright | Load, select from tree ↔ canvas, isolate, back restores selection, error + retry (route-abort the GLB) |

WebGL may be unavailable in CI. Keep the logic testable outside the canvas, and run the canvas tests in headed/GPU Playwright locally.

## Common mistakes

- Rendering a placeholder box for a missing scale → must be `unavailable`.
- Using the GLB node name as the display label → go through `nodeMapping` + term dictionary.
- Leaving `frameloop="always"` → battery drain on mobile.
