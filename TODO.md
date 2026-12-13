# Phase 0: Deep Path A asset evaluation

- [x] Inspect existing local evaluation evidence and check for a tracker.
- [x] Research public candidate metadata without uploading project files.
- [x] Record candidate suitability, provenance limits, and acceptance gaps; static checks passed and both name tables returned zero deep-level matches.
- [x] Verify downloaded candidate container, metadata, mesh counts, hierarchy, and license field.
- [x] Record and verify the approved dedicated-asset direction, schematic-only candidate role, acceptance criteria and proposed multi-scale scene contract in the existing assessment. Local documentation checks passed on 2026-11-10: required content, source references, evidence paths, Markdown structure and whitespace. No source re-fetch or anatomical acceptance was performed.
- [x] Record and validate the bounded 2026-11-11 source/rights follow-up for the Sketchfab, Fab and EasyAnatomyLab leads. Local checks passed for follow-up content/status, nine unique HTTPS source references, Markdown structure and whitespace. No additional model acquisition or anatomical acceptance occurred.
- [?] Verify exact reusable-file rights for a dedicated Myofibril/Sarcomere asset before requesting additional downloads. Sketchfab direct retrieval returned HTTP 403; Fab terms/cost were not established; EasyAnatomyLab embed availability did not establish reusable-file rights. No dedicated asset is accepted.
- [?] Verify world-space units, shaded rendering, and semantic anatomy with a suitable local viewer. GLB validator passed with 0 errors and 0 warnings. The local SVG preview exists at `evaluation/glb-check-preview-svg/preview-xz.svg`, but Computer Use could not open it because the browser URL could not be verified. 2026-12-14: the shaded render is done (`evaluation/glb-check-shaded-2026-12-14/`, local three.js viewer, Playwright Chromium, WebGL2). Units are still undeclared and the semantic identity of the 5 generic meshes is still unestablished, so this item stays open.
- [?] Obtain independent anatomical review before accepting the complete deep path.
- [?] Resolve the existing BodyParts3D license discrepancy with DBCLS. Evidence 2026-12-14: the website/README state CC BY 4.0; all checked OBJ headers in the 4.0 IS-A archive state CC BY-SA 2.1 Japan.
- [x] 2026-12-14: Convert the IS-A muscle-organ subtree (FMA5022: 535 concepts, 323 FJ files) to evaluation GLBs in `evaluation/bp3d-muscle-glb-2026-12-14/`: raw 58.1 MB, meshopt 17.1 MB, 323 mesh nodes, validator 0 errors/0 warnings. Not accepted.
- [x] 2026-12-14: Shaded render of the meshopt muscle GLB (front/back/right) in `evaluation/bp3d-muscle-glb-2026-12-14/shaded-*.png`. Upright, anterior faces +Z, shading/normals look smooth; 149/152 "left"-named structures have center X > 0 (subject's left on viewer's right in front view = not mirrored). 323 draw calls, 2.09M triangles; mobile performance and anatomy review remain open.
- [x] 2026-12-14: Simplification trial (`evaluation/bp3d-muscle-simplify-2026-12-14/`, error 0.001 of mesh radius, nodes < 500 triangles untouched: 23/323). Target vertex ratio 0.5 / 0.25 / 0.1 → kept 53% / 39% / 36% of triangles (1.11M / 0.81M / 0.75M; 11.3 / 9.1 / 8.7 MB meshopt), validator 0 errors/0 warnings. The error cap is what limits r025/r010. Side-by-side renders (full, forearm, lumbar intertransversarius) show no visible structure loss; the fine surface striation is smoother at r025/r010. Largest bbox shift: FJ1547/FJ1547M 4.97 mm, cause not identified; all 5 segments per side are still visible. Draw calls are unchanged (323). No variant is accepted. Anatomy review is required before any simplified geometry is used.
- [x] 2026-12-14: Runtime batching trial on r025 (`evaluation/viewer/?batch=1`, three.js BatchedMesh, GLB unchanged) in `evaluation/bp3d-muscle-batch-2026-12-14/`. Draw calls 323 → 1 (WEBGL_multi_draw available). Pick parity plain vs batched: 819 NDC points, 247 hits on 93 structures, 0 mismatches. Highlight, isolate (2 visible), hide (322 visible, pick falls through to the next structure) and show-all (323) all work. Front render pixel diff is 31/216,000 sampled px (max channel 38). Local frame time 37.6 → 31.3 ms (Playwright Chromium, one machine; not a device benchmark). Mobile testing is still open.

## Phase 1: Scaffold + gross viewer (started 2026-12-14 at user request)

- [x] Scaffold Vite 8.4.0 + React 19.3 + TS 6.0 + R3F 9.8 + drei 10.7, Vitest 5.1, Playwright 1.65 (local Chrome) and ESLint 10. Pinned versions are ≥2 weeks old; installed with `--ignore-scripts`; `npm audit` reports 0 vulnerabilities.
- [x] Asset manifest + gate test (`src/data/asset-manifest.ts`): public files need `rightsStatus: verified`; the r025 GLB is served from git-ignored `local-assets/` in dev only. The production build contains no GLB and shows "unavailable".
- [x] Gross muscle scene: runtime BatchedMesh (1 draw call), click/list selection, hide, isolate, show all, search, info panel, status chips, disclaimer, attribution, and the error → retry state. Drill-down is disabled with a reason.
- [ ] Term dictionary (Thai terms need cited sources; English from BodyParts3D only, unreviewed).
- [ ] Code-split three/drei (the main chunk is 1.24 MB, 341 KB gzip) and lazy-load scenes.
- [ ] Mobile/touch pass and device performance measurements.
- [ ] History stack and camera restore for future multi-scale navigation.

No external upload, paid service, publication or deployment is authorized by this checklist.
