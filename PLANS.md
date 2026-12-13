# PLANS.md: 3D Anatomy Web Application

Direction and phase gates. [TODO.md](TODO.md) holds the current checklist. This file holds the roadmap. Do not delete or reorder phases without the user's approval.

## Goal

Thai medical and science students can explore human anatomy in 3D and drill from gross anatomy down to the sarcomere. Every scene is honest about its source, scale, and review status.

### Success criteria (v1)

- Gross anatomy scene: the user can rotate, zoom, select, isolate, hide, and search structures. Labels appear in Thai and English.
- At least the Muscle → Muscle Fiber transition works with accepted assets. Missing scales show an explicit unavailable state.
- Every scene shows attribution, rights status, a scale statement, and review status.
- Performance numbers are measured on named devices (desktop + one mid-range Android phone). We make no FPS claim without a measurement.
- An independent anatomy reviewer has signed off on all labels shipped as "reviewed".

## Phases

### Phase 0: Asset evaluation *(open)*

Exit gate: each scene in v1 scope has an asset that meets the acceptance criteria in `evaluation/deep-path-a-assessment.md`, or is explicitly scoped out as *unavailable*.

Open items (see TODO.md):

- Exact reusable-file rights for a dedicated Myofibril/Sarcomere asset
- Shaded rendering and semantic check of the muscle-fiber GLB
- Independent anatomy review
- BodyParts3D license discrepancy with DBCLS

### Phase 1: Scaffold + gross anatomy viewer *(started 2026-12-14; local prototype only)*

Done 2026-12-14: scaffold, manifest gate and test, runtime BatchedMesh viewer with select/hide/isolate/search, status chips, and the unavailable/error/retry states. See TODO.md. Still to do in this phase: term dictionary, lazy-loading/code-splitting, and a mobile pass.

Can start once the user authorizes it, even if Phase 0 deep-scale items are still open, because gross anatomy does not depend on them. It needs the BodyParts3D license question resolved, or an explicit user decision to prototype locally without publishing.

- Scaffold Vite + React + TS + R3F, Vitest, Playwright, ESLint
- Asset manifest schema and validation test (provenance, rights, scale, review fields are required)
- BodyParts3D subset pipeline: OBJ → GLB with draco/meshopt compression, named nodes mapped to FMA IDs
- Viewer: orbit camera, selection, isolation, hide/show, search, info panel
- Thai/English term dictionary for the included structures (status: *unreviewed* until review)

### Phase 2: Multi-scale navigation

- Scene graph and breadcrumb navigation that preserves context and returns to the previous scene
- Muscle-fiber scene using the schematic candidate, *only if* the semantic/shaded check passes. It shows the schematic disclaimer.
- Unavailable/retry/error states for missing or failed scenes
- Myofibril and Sarcomere scenes only with accepted assets

### Phase 3: Content and review

- Thai descriptions, learning notes, and term glossary
- Independent anatomy review pass. Status changes from *unreviewed* to *reviewed* per item.

### Phase 4: Quality

- Accessibility (keyboard selection, screen-reader structure list, contrast)
- Performance budgets measured on target devices, plus a mobile/touch pass
- Load-failure recovery tests

### Phase 5: Release

- Hosting decision, attribution page, license for project code
- Deployment needs explicit user authorization

## Open decisions

| Decision | Options | Owner |
| --- | --- | --- |
| Hosting | Static host (e.g. Cloudflare Pages, Netlify, GitHub Pages) | User |
| Compression | Draco vs Meshopt (measure size and decode time) | Phase 1 |
| BodyParts3D subset | Which systems ship in v1 (e.g. musculoskeletal only) | User |
| Sarcomere asset | Wait for rights / buy Fab listing / commission a reviewed schematic | User (needs budget approval) |
| Project code license | MIT / proprietary / other | User |
| Anatomy reviewer | Who reviews and how sign-off is recorded | User |

## Constraints

- Educational only, not for clinical use
- No paid services, purchases, uploads, or deployment without explicit authorization
- No fabricated or substituted anatomy (see AGENTS.md domain rules)
