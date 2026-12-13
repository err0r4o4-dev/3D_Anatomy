---
name: evaluating-anatomy-assets
description: Use when a 3D anatomy model candidate is proposed, found on Sketchfab/Fab/other sites, supplied by the user, considered for download or purchase, or about to be copied into public/assets in the 3D Anatomy project; also when checking a model's license, provenance, species, scale, or semantic node names.
---

# Evaluating Anatomy Assets

## Overview

A model is **unaccepted until every gate has evidence**. A file that passes the validator, renders nicely, or carries a CC license in its metadata is still unaccepted. Accepting an asset is a recorded decision in `evaluation/deep-path-a-assessment.md`. It does not happen just because a file was downloaded.

## Gates (all required before `public/assets/`)

| Gate | Evidence that closes it | Does NOT close it |
| --- | --- | --- |
| Provenance | Source URL, creator, version/retrieval date, SHA256, species, tissue, measured vs reconstruction vs schematic | A "human" label in the title |
| Rights | Exact license + attribution + modification/redistribution terms for geometry AND textures | `asset.extras` license string alone; "Download Free" wording; embed availability |
| Semantics | Named nodes or a reviewed mapping to stable IDs (e.g. FMA); selection/isolation demonstrated | Generic `Object_N` names; a creator's description |
| Scale | Declared units + transform → physical scale from source, OR stated "schematic, not to scale" | Fit-to-screen bounds; comparing independently fitted previews |
| Rendering | Validator 0 errors + shaded render + selection/isolation/load-error check in a local viewer, with browser/device recorded | Validator pass alone; wireframe preview |
| Review | Independent qualified anatomy reviewer's findings + disposition recorded | Software checks; agent judgement; OpenStax as a reference |

## Procedure

1. **Before any acquisition:** get the user's specific authorization for that exact download or purchase. Never request passwords or tokens in chat, bypass HTTP 403 or other access controls, or scrape a viewer for geometry.
2. Record the candidate in the assessment's "Candidate records" section: source, creator, UID, and what is known vs unknown. Cite each source as `[Sn]`.
3. For a local file: compute SHA256 (`Get-FileHash -Algorithm SHA256`), run the validator (see README.md), and list the nodes, meshes, materials, and root transforms. Write output to a **new** directory under `evaluation/`.
4. Mark each gate as PASS (with evidence path), OPEN, or BLOCKED (with reason).
5. Set the status to one of: `ACCEPTED`, `CANDIDATE (schematic)`, `HOLD`, `REFERENCE ONLY`, `BLOCKED`. Only the user plus a recorded review can set `ACCEPTED`.
6. Update TODO.md and keep its unresolved `[?]` items.

## Never substitute

When a level has no accepted asset, report it as missing. Do not use instead:
- another species (e.g. frog or mouse filament data) presented as human,
- molecular maps (EMD-12289, PDB 6KN8) presented as a whole sarcomere,
- a custom-built schematic. That is a separate proposal and needs authorization plus scientific review.

## Common mistakes

- Writing "accepted" because the validator passed → validator ≠ anatomy.
- Renaming `Object_6` to "Myofibril" because it looks like one → needs a documented mapping and review.
- Downloading "just to inspect" without authorization → ask first.
- Treating an indexed/cached page as a live license check → say it is indexed evidence.
