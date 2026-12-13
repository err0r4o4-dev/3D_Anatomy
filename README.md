# 3D Anatomy Web Application

An interactive 3D anatomy viewer for Thai medical and science students. It navigates across scales, from the whole human body down to the sarcomere:

```text
Human Body → Muscle → Muscle Fiber → Myofibril → Sarcomere
```

Each scale is a separate scene built from a separately sourced 3D asset. Each scene states its source, license, scale, and review status.

> **Educational use only. Not for clinical use.** Anatomical accuracy is not established until an independent qualified review is recorded.

## Status

**Phase 0: asset evaluation (open).** No application code exists yet.

| Scale | Candidate | Status |
| --- | --- | --- |
| Human Body / Muscle | BodyParts3D 4.0 (DBCLS), 2,234 meshes | Pending license clarification + anatomy review |
| Muscle Fiber | "Skeletal Muscle Cell Anatomy" GLB (Sketchfab, CC-BY-4.0) | Unaccepted educational schematic candidate |
| Myofibril | none | Missing accepted asset |
| Sarcomere | Sketchfab / Fab / EasyAnatomyLab leads | Blocked on rights; no accepted asset |

Details: [evaluation/deep-path-a-assessment.md](evaluation/deep-path-a-assessment.md) · Checklist: [TODO.md](TODO.md) · Roadmap: [PLANS.md](PLANS.md)

## Planned stack

Vite · React · TypeScript · Three.js via React Three Fiber + drei · Vitest · Playwright. The UI is in Thai with English anatomical terms. See [AGENTS.md](AGENTS.md).

## Repository layout

```text
AGENTS.md        Agent rules (canonical)
CLAUDE.md        Claude Code entry; imports AGENTS.md
PLANS.md         Phases, gates, open decisions
DESIGN.md        UX and visual design spec
TODO.md          Current Phase 0 checklist
.claude/skills/  Project-specific agent skills
evaluation/      Phase 0 evidence, scripts, and source metadata
```

## Evaluation tools (Windows)

Prerequisites: PowerShell 7+ and Node 24.

```powershell
# Validate a GLB with the Khronos validator (library API; the package has no CLI)
node -e "const v=require('./evaluation/gltf-tools/node_modules/gltf-validator');const fs=require('fs');v.validateBytes(new Uint8Array(fs.readFileSync(process.argv[1]))).then(r=>console.log(JSON.stringify({errors:r.issues.numErrors,warnings:r.issues.numWarnings,infos:r.issues.numInfos})))" "<file.glb>"

# Wireframe/container preview of a GLB (writes to a NEW output directory)
node evaluation/render-glb-preview.mjs <file.glb> evaluation/<new-output-dir>
```

The preview scripts refuse to overwrite existing output.

```powershell
# BodyParts3D subset -> GLB (evaluation only; requires: npm install --prefix scripts/assets --ignore-scripts)
pwsh scripts/assets/extract-bp3d-subset.ps1 -RootConcept FMA5022 -Tree isa -OutDir evaluation/<new-dir>/obj
node --max-old-space-size=8192 scripts/assets/build-bp3d-glb.mjs evaluation/<new-dir>/obj evaluation/<new-dir> <name>
```

Large source archives (`evaluation/**/*.zip`, ~200 MB total) are not tracked by git. Download BodyParts3D 4.0 from DBCLS and check its SHA256 against the value recorded in `evaluation/geometry-check-wireframe/summary.json`.

## Development

Phase 1 prototype (gross muscle scene, local only):

```powershell
npm install --ignore-scripts
# Rights-pending model: copy the evaluation build into the git-ignored dev-only folder
New-Item -ItemType Directory local-assets -Force
Copy-Item evaluation/bp3d-muscle-simplify-2026-12-14/bp3d-muscle-r025.glb local-assets/
npm run dev        # http://localhost:5173
npm run test       # Vitest
npm run test:e2e   # Playwright (uses installed Google Chrome)
npm run build      # production build: rights-pending scenes show "unavailable"
```

Rebuilding `bp3d-muscle-r025.glb` from source: see "Evaluation tools" above (extract → build → `simplify-glb.mjs ... r025 0.25 0.001 500`).

## Attribution

- BodyParts3D, © The Database Center for Life Science. The DBCLS website states CC Attribution 4.0 International, but the OBJ file headers state CC Attribution-Share Alike 2.1 Japan. Clarification with DBCLS is pending (see TODO.md).
- "Skeletal Muscle Cell Anatomy" by _Bonehead14 (Sketchfab), CC-BY-4.0 per embedded metadata. It is not yet accepted for use.

## License

Project code license not yet chosen. Third-party assets keep their own licenses.
