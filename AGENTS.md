# AGENTS.md: 3D Anatomy Web Application

Canonical instructions for any coding agent working in this folder. `CLAUDE.md` imports this file. If anything here conflicts with the user's global instructions, the global instructions take precedence.

## Project in one paragraph

This project is an interactive 3D anatomy viewer for Thai medical and science students. The UI is in Thai and anatomical terms are shown in Thai and English. Its signature feature is multi-scale navigation: **Human Body → Muscle → Muscle Fiber → Myofibril → Sarcomere**, where each scale is a separate scene built from a separately sourced asset. It is an educational tool and is **not for clinical use**.

## Current status (read before doing anything)

- **Phase 0 (asset evaluation) is still open** for license, anatomy review and deep scales. **Phase 1 started on 2026-12-14** at the user's request: the app is scaffolded and has a local gross-muscle prototype. See [PLANS.md](PLANS.md) and [TODO.md](TODO.md).
- Evidence and decisions so far are recorded in [evaluation/deep-path-a-assessment.md](evaluation/deep-path-a-assessment.md). Treat it as the source of truth for the asset status of each scale.
- No asset is accepted yet. BodyParts3D (gross anatomy) is waiting on license clarification and anatomy review. The muscle-fiber GLB is only an *unaccepted educational schematic candidate*. Myofibril and Sarcomere have no accepted asset.

## Stack (decided and scaffolded 2026-12-14)

| Concern | Choice |
| --- | --- |
| Build/dev | Vite |
| UI | React + TypeScript (strict) |
| 3D | Three.js via `@react-three/fiber` + `@react-three/drei` |
| Assets | glTF 2.0 / GLB, validated with Khronos `gltf-validator` |
| Unit/component tests | Vitest + React Testing Library |
| E2E / visual | Playwright |
| i18n | Thai (default) + English terms |
| Runtime | Node 24 (local) |

Do not add dependencies beyond this table without user approval (R10). Adding a package that is listed here is still a dependency installation: confirm the scaffold step has been authorized.

## Commands

Keep this table in sync with `package.json`. Versions are pinned to releases at least 2 weeks old (supply-chain caution), and `npm install --ignore-scripts` is used. Playwright uses the locally installed Chrome (`channel: 'chrome'`), so no browser download is needed.

| Purpose | Command |
| --- | --- |
| Dev server | `npm run dev` |
| Type check | `npm run typecheck` |
| Lint | `npm run lint` |
| Unit tests | `npm run test` |
| E2E | `npm run test:e2e` |
| Build | `npm run build` |

Existing evaluation tools (Windows PowerShell):

- `evaluation/inspect-geometry.ps1`: scans BodyParts3D OBJ archives and writes mesh metrics/previews. It refuses to overwrite existing output.
- `evaluation/render-glb-preview.ps1` and `evaluation/render-glb-preview.mjs`: GLB container inspection and wireframe previews (PNG/SVG). They refuse to overwrite existing output.
- `scripts/assets/`: BodyParts3D conversion (gltf-transform 4.5.1 + meshoptimizer, dev-only). `extract-bp3d-subset.ps1` pulls the OBJ files under an FMA root concept, and `build-bp3d-glb.mjs` writes raw + meshopt GLBs with a summary. `simplify-glb.mjs <raw.glb> <outDir> <name> <ratio> <error> <minTriangles>` simplifies per node and writes a per-node report (triangles, bbox shift in mm). Parser tests: `node --test "scripts/assets/test/*.test.mjs"`. Install: `npm install --prefix scripts/assets --ignore-scripts`.
- `evaluation/viewer/`: local shaded GLB viewer (three.js 0.187.0). Start it with `node evaluation/viewer/server.mjs 5178 name=path.glb ...` (binds to 127.0.0.1 and serves only the files you map), then open `/?model=<name>&view=front|back|right|left|top`. `window.__viewer` exposes the load stats. `&batch=1` runs a runtime BatchedMesh, and `window.__api` provides `pick/hide/isolate/highlight/showAll/bench`. Capture the screen with Playwright (MCP).
- `evaluation/gltf-tools/node_modules/gltf-validator`: Khronos validator (2.0.0-dev.3.10). It is a library with no CLI; README.md has a one-line `node -e` invocation using `validateBytes`.

## Planned layout

```text
src/
  app/            # shell, routing between scenes, providers
  scenes/         # one folder per scale: gross/, fiber/, myofibril/, sarcomere/
  components/     # UI panels, breadcrumb, info panel, status badges
  three/          # shared R3F helpers: loaders, selection, camera rigs
  data/           # asset manifest, term dictionary (th/en), scene graph
  i18n/
public/assets/    # ONLY accepted, rights-cleared GLB files
local-assets/     # git-ignored; rights-pending files served by the DEV server only (vite.config.ts)
e2e/              # Playwright specs
evaluation/       # Phase 0 evidence; never imported by app code
```

## Non-negotiable domain rules

These come from the approved assessment. Breaking them is a correctness bug, not a style issue.

1. **Asset gate.** A model enters `public/assets/` only after it passes the acceptance criteria in the assessment: provenance, rights, semantic mapping, scale statement, rendering check, and anatomy review. Use the `evaluating-anatomy-assets` skill.
2. **No fabricated anatomy.** Never give a generic mesh (`Object_4`, etc.) an anatomical name without a documented mapping. Never model or "fill in" a missing structure as a substitute. A missing level shows an explicit *unavailable* state.
3. **No silent substitution.** Do not substitute another species, a cardiac structure, or a molecular map (e.g. EMD-12289, PDB 6KN8) for human skeletal muscle.
4. **Scale honesty.** Every scene declares a scale statement: either a source-supported physical scale or "schematic, not to scale". Never infer biological size from fit-to-screen bounds.
5. **Visible status.** Every scene shows its source/attribution, rights status, and review status. An unreviewed schematic shows: *"Educational schematic prototype. Anatomical accuracy and physical scale have not been verified. Not for clinical use."*
6. **Separate scenes, not one specimen.** Transitions between scales describe educational relationships. They must not imply a single registered specimen or a continuous calibrated scan.
7. **Attribution.** Keep the CC-BY attribution text required by each source. For BodyParts3D: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International". The license discrepancy recorded in TODO.md is still unresolved: the DBCLS website states CC BY 4.0, but every OBJ header in the 4.0 archives states "CC Attribution-Share Alike 2.1 Japan". Until DBCLS clarifies, treat derived GLBs as possibly ShareAlike.

## Data and external-action rules

- Large source archives (`evaluation/**/*.zip`) and raw model files are git-ignored. Record their SHA256 in docs and do not commit them.
- Do not download, purchase, or request new models; send emails to creators or DBCLS; call paid APIs; or upload project files without specific user authorization. Never bypass access controls (e.g. Sketchfab HTTP 403) or scrape viewers for geometry.
- Do not overwrite existing evaluation output. The scripts refuse to, so write to a new directory instead.

## Working rules

- Check `git status` before touching files. The repo was initialized on 2026-12-14 with no commits.
- Use TDD for app features: write a failing Vitest/Playwright test first.
- Before claiming done: run the targeted tests, impacted tests, build, lint, and typecheck, then review the diff. Report any check you did not run as *not run*, never as passed.
- Use Thai for user-facing UI copy and keep English anatomical terms alongside. Use the `writing-anatomy-content` skill.
- Software validation (validator passes, renders load) is **not** anatomical validation. Only a qualified reviewer closes anatomy review.

## Project skills

Located in `.claude/skills/`:

| Skill | Use for |
| --- | --- |
| `evaluating-anatomy-assets` | Any candidate model, download, license check, or promotion to `public/assets/` |
| `preparing-gltf-assets` | OBJ→GLB conversion, optimization, validation, manifest entries |
| `building-r3f-anatomy-scenes` | Viewer, scenes, selection/isolation, transitions, performance |
| `writing-anatomy-content` | Labels, Thai/English terms, descriptions, disclaimers, attribution UI |

Installed general skills that fit this project: `superpowers:test-driven-development`, `superpowers:systematic-debugging`, `superpowers:verification-before-completion`, `webapp-testing` (Playwright), `react-best-practices:vercel-react-best-practices`, `web-quality-skills:accessibility`, `web-quality-skills:performance`, `impeccable:impeccable` (UI design work against DESIGN.md).

## Related docs

- [README.md](README.md): overview and setup
- [PLANS.md](PLANS.md): phases, gates, open decisions
- [DESIGN.md](DESIGN.md): UX, visual system, scene states
- [TODO.md](TODO.md): current Phase 0 checklist
