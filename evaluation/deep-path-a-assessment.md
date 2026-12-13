# Deep Path A asset assessment

Assessment date: 2026-11-10 (Asia/Bangkok).
Candidate provenance/rights follow-up: 2026-11-11 (Asia/Bangkok).
Scope: Phase 0 candidate evaluation only. The user supplied a downloaded GLB for local inspection.

## Acceptance status

Human Body -> Muscle -> Muscle Fiber -> Myofibril -> Sarcomere is not yet supported by an accepted asset set.
Existing BodyParts3D geometry covers gross anatomy. The local English name tables have no matches for muscle fiber, muscle fibre, myofibril, or sarcomere. This name search does not prove that no related structures exist elsewhere.

| Level | Current evidence | Acceptance gap |
| --- | --- | --- |
| Human Body / Muscle | Local BodyParts3D IS-A evaluation | License clarification and anatomical review remain open |
| Muscle Fiber | Skeletal Muscle Cell Anatomy candidate [S1] | GLB verified locally; semantic identity and scientific suitability remain unverified |
| Myofibril | S1 description mentions myofibrils; OpenStax describes the hierarchy [S5] | Separate selectable mesh and complete geometry not demonstrated |
| Sarcomere | Sarcomere Model candidate [S2]; additional leads [S7, S8] | No accepted asset; exact reusable-file rights and geometry remain unverified |
| Molecular detail | EMD-12289 [S3] and PDB 6KN8 [S4] inspected | Neither qualifies as a complete human skeletal-muscle sarcomere |

## Selected direction

Decision recorded on 2026-11-10 following user approval: evaluate dedicated Myofibril and Sarcomere assets and plan separate scenes for each scale. This approval covers the local assessment update, not application implementation or asset acceptance.

Reserve the downloaded GLB as an educational schematic prototype candidate for the muscle cell/fiber scene. Its identity, internal structures and physical calibration remain unverified. Do not assign anatomical names to generic meshes without evidence. Any later prototype using it must display: "Educational schematic prototype. Anatomical accuracy and physical scale have not been verified. Not for clinical use."

## Proposed asset acceptance criteria

These are project evaluation requirements, not an endorsement of any candidate. Each requires matching evidence before acceptance.

- Provenance: retain source, creator, version or retrieval date, file hash, species and tissue type when known. Distinguish measured specimens, reconstructions and schematics. Unknown species must not be presented as verified human anatomy.
- Rights: record the exact license, attribution and modification/redistribution obligations for geometry and textures before integration. Embedded license metadata alone does not close this check.
- Semantic selection: document the structure represented by each object using meaningful node/mesh names or a reviewed mapping to stable identifiers. Demonstrate selection and isolation; record geometry that cannot be separated.
- Myofibril coverage: demonstrate the claimed relationship to the fiber and arrangement of sarcomeres. Identify relationships explained through separate scenes rather than directly modeled.
- Sarcomere coverage: provide reviewable Z-disc, M-line, A-band, I-band, H-zone and actin/myosin representations. Distinguish selectable geometry from labeled regions; every band or zone need not be a separate mesh. A qualified anatomy reviewer must assess labels and spatial relationships.
- Scale: document coordinates, transforms and the conversion to a source-supported physical scale, or explicitly identify the asset as a schematic not to scale. Do not infer biological dimensions from fit-to-screen size.
- Rendering: validate the file and inspect shaded output, selection, isolation, load errors and recovery in an authorized local viewer. Record browser/device, load time and measured performance before claiming mobile or FPS acceptance.
- Review: record independent qualified anatomical review, findings and their disposition before accepting the complete path. Software validation does not establish anatomical correctness.

## Proposed multi-scale scene contract

This is an assessment-level design only; no runtime or scene files are implemented.

| Scene | Candidate role | Admission status |
| --- | --- | --- |
| Gross anatomy | BodyParts3D body and muscle context | Pending license clarification and anatomy review |
| Muscle cell/fiber | Downloaded educational schematic candidate | Pending semantic and visual review; no physical calibration claim |
| Myofibril | Dedicated asset to be evaluated | Missing accepted asset |
| Sarcomere | Dedicated asset to be evaluated | Missing accepted asset |

Each future scene needs provenance, rights status, semantic mapping, a scale statement and review status. Transition links express educational relationships between separate assets, not one registered specimen or a continuous calibrated scan.

Proposed navigation preserves the selected context and provides a return to the previous scene. Missing, unreviewed or failed assets need an explicit unavailable state and return action; retry applies to recoverable load failures. Never silently substitute another species or fabricate missing structures. Fascicle coverage remains an unresolved asset gap, not a verified feature of the downloaded GLB.

Next evaluation step: verify dedicated candidate source metadata and rights, then inspect specifically authorized downloads against these criteria. Keep the existing downloaded file unchanged. Phase 0 stays open while asset, license and anatomy-review gaps remain.

## Candidate records

### Skeletal Muscle Cell Anatomy

- Creator: _Bonehead14. Sketchfab UID: a491668e5891445e8e29d6ac4abf41bd.
- Search-index metadata lists CC Attribution, 31.8k triangles and 11.6k vertices, published 2023-11-14 [S1].
- Creator describes a low-poly educational VR model with a normal texture [S1].
- The user supplied `skeletal_muscle_cell_anatomy.glb`; SHA256 is `EBA5B08C1107024175CCA01FBF956C2BDEF164AC77826F9F91628E7706D97BA9`.
- The GLB is valid at the container level: glTF 2.0, Sketchfab generator, five triangle meshes, 30,596 vertices, 31,800 triangles, 13 nodes, three materials and one embedded PNG.
- Khronos `gltf-validator` reports 0 errors, 0 warnings and 3 informational `UNUSED_OBJECT` messages for unused texture-coordinate accessors on meshes 2-4. It reports five draw calls and no animations or skins.
- Embedded `asset.extras` records `CC-BY-4.0`, the creator and the Sketchfab source URL. This is file metadata, not a legal review of all dependencies or attribution obligations.
- Units are not declared. A root transform contains scale `0.0032797237`; its physical meaning is unknown.
- Mesh nodes use generic names (`Object_4`, `Object_6`, `Object_8`, `Object_10`, `Object_12`). The file does not expose a selectable semantic hierarchy for muscle fiber, myofibril and sarcomere.
- Treat this as an educational illustration candidate. A human label or creator description does not establish specimen provenance or anatomical accuracy.
- No shaded render, physical calibration, browser performance or independent anatomy review has been completed.

### Sarcomere Model

- Creator: rgmz2015. Sketchfab UID: a0f57ca1a44f4658b515fca5bf2131e5 [S2].
- Indexed embed title says Download Free 3D model. That does not establish present download access or reuse permission.
- Species, license, geometry counts, scale, labels and file formats remain unknown.
- Follow-up on 2026-11-11: indexed creator-profile and embed text still identify the model and creator [S2, S9]. Direct embed retrieval returned HTTP 403. No access control was bypassed. Status: BLOCKED for exact model-license verification; the indexed download wording is insufficient to request acquisition.

### Skeletal Muscle Fiber - Myofibril and Sarcomere Anatomy (Fab)

- Publisher shown: Salman3D; listing ID c50a4679-f4fd-4fe5-82aa-de4790ff442e [S7]. Retrieved listing text describes myofibrils and sarcomeres and lists Blender/FBX formats.
- This is a purchase-oriented listing. The retrieved text did not expose a usable price, selected license or full model-specific terms. Do not assume it is free or that raw-file redistribution is permitted.
- Statements about scientific accuracy and real-time suitability are seller claims, not independent validation. Species provenance, physical calibration, selectable hierarchy and actual file contents were not established.
- Status: HOLD. Do not buy, download or integrate. A later purchase decision requires exact terms, cost approval and evidence against the acceptance criteria.

### Sarcomere Diagram (EasyAnatomyLab)

- The publisher's page describes an interactive labeled schematic with band/zone controls and offers website embedding [S8]. Runtime behavior was not tested.
- The publisher explicitly describes frog-muscle filament lengths, exaggerated widths and reduced filament counts. This is not evidence of a measured human specimen or uniformly calibrated human geometry.
- The inspected page offers embedding, but did not establish a downloadable model-file license, source-code reuse rights or permission to redistribute geometry. Embed availability must not be interpreted as those rights.
- Status: REFERENCE ONLY. No embed was added, geometry extracted or asset downloaded. It does not satisfy the dedicated reusable human-asset requirement.

## Follow-up decision: 2026-11-11

The bounded source review found leads, but did not establish a dedicated asset with both verified reuse rights and anatomical suitability. This is not an exhaustive claim that no suitable model exists.

- Keep the current GLB as an unaccepted schematic candidate. Do not promote a marketplace description or an interactive website to an accepted asset.
- Prioritize obtaining the exact public model-license record for the existing Sarcomere Model. If unavailable, require a rights statement from its creator before requesting a model download. No message was sent in this pass.
- Keep the Fab lead on hold unless a budget and exact license are approved. Keep EasyAnatomyLab as a reference, not a local asset source.
- Continue the Phase 0 rights and anatomical-review gates. BodyParts3D clarification remains unresolved; no email reply was checked in this pass.

### Experimental structures that must not be mislabeled

- EMD-12289 is an in situ actomyosin complex from the A-band of mouse psoas muscle in rigor. EMDB lists Mus musculus and a 10.2 angstrom map [S3]. It is not a complete human sarcomere.
- PDB 6KN8 is a cardiac thin-filament structure. Its listed components include rabbit skeletal actin and human cardiac regulatory proteins [S4]. It is neither an all-human skeletal assembly nor a complete sarcomere.
- These entries can inform a later reviewed comparison. They cannot silently replace missing human skeletal assets.

## Proposed evaluation sequence

1. Obtain specific authorization before acquiring a new model archive. Sketchfab's Download API requires user authentication [S6]. Do not request passwords or tokens in chat, bypass access controls, or scrape a viewer to recover protected geometry.
2. Inspect the candidate's exact license and attribution requirements before integration. Retain its source, creator, version and archive hash.
3. Check whether fiber, myofibrils and sarcomeres are separate named objects with enough geometry for selection and isolation. A description or screenshot is insufficient.
4. Measure units, bounds and mesh complexity from the files. Do not compare apparent sizes across independently fitted previews.
5. Require an independent anatomy review of containment, labels and any claimed dimensions. OpenStax supplies a reference for the hierarchy [S5], not validation of these particular assets.
6. If accepted, specify contextual transitions between separately sourced scenes. Do not imply that independently sourced scales form one registered specimen or continuous scan.
7. If a required level is absent, report the missing asset. A custom schematic is a separate proposal requiring authorization and scientific review; it is not an accepted substitute here.

## Verification and limits

- Local evidence: evaluation/geometry-check-wireframe/summary.json and evaluation/glb-check/summary.json. The GLB summary was generated from the user-supplied file on 2026-11-10.
- A local sampled X/Z wireframe preview was generated at evaluation/glb-check-preview-svg/preview-xz.svg. It uses the scene node transforms and samples every eighth triangle for responsiveness.
- An attempt to inspect that preview in the existing Chrome window was blocked by the Computer Use browser-safety boundary because the current browser URL could not be verified. Therefore no visual shaded-render or human visual acceptance result is recorded.
- Historical research evidence from 2026-11-10: S3 and S4 official entry pages were read; S1, S2, S5 and S6 evidence came from search-index excerpts. No source pages were re-fetched for the selected-direction update on that date.
- Follow-up evidence from 2026-11-11: inspected retrieved publisher-page text for S7 and S8 and indexed text for S2 and S9. Direct S2 retrieval failed with HTTP 403. Retrieved/indexed pages may be cached; no live checkout, download access, model-file rights or runtime behavior was verified. General web-search calls initially returned no readable output; the supported search-service tool subsequently returned usable text. No Firecrawl credit-consuming call was made.
- Required next checks: dedicated candidate source/license verification, semantic and shaded inspection of specifically authorized downloaded files, independent anatomy review, then an authorized interactive rendering benchmark.
- No app code, renderer dependencies, authentication changes, external uploads, paid research calls or publication were performed.
- This assessment does not close Phase 0 or establish legal or scientific approval.

## Shaded render follow-up: 2026-12-14

- Tool: `evaluation/viewer/` (three.js 0.187.0, original file materials, hemisphere + directional light), captured with Playwright Chromium (WebGL 2.0, OpenGL ES 3.0 Chromium). These are local captures on one machine. The load times are not performance benchmarks.
- Skeletal Muscle Cell Anatomy GLB (`evaluation/glb-check-shaded-2026-12-14/fiber-front.png`, `fiber-right.png`): the file loaded without error, with 5 meshes, 31,800 triangles and 5 draw calls. It renders as a bundle of parallel pink cylinders with a banded surface (material `Material.001`), with dark-red elongated ellipsoids (material `Blood`) at the periphery and between cylinders, and pale grey spheroids (material `Material`) between cylinders. No enclosing outer surface is visible. The world size is 0.042 × 0.041 × 0.143 units with the long axis along Z, and units are still undeclared. This is a visual description only. No anatomical identity is assigned to any mesh.
- BodyParts3D muscle-organ GLB: see TODO.md and `evaluation/bp3d-muscle-glb-2026-12-14/`. Note that the OBJ headers state CC BY-SA 2.1 Japan, whereas the DBCLS website states CC BY 4.0.
- Still open: units/scale, semantic mapping, independent anatomy review, and rights for dedicated Myofibril/Sarcomere assets.

## Sources

- [S1] https://sketchfab.com/3d-models/skeletal-muscle-cell-anatomy-a491668e5891445e8e29d6ac4abf41bd
- [S2] https://sketchfab.com/models/a0f57ca1a44f4658b515fca5bf2131e5/embed
- [S3] https://www.ebi.ac.uk/emdb/EMD-12289
- [S4] https://www.rcsb.org/structure/6KN8
- [S5] https://openstax.org/books/anatomy-and-physiology-2e/pages/10-2-skeletal-muscle
- [S6] https://sketchfab.com/developers/download-api
- [S7] https://www.fab.com/listings/c50a4679-f4fd-4fe5-82aa-de4790ff442e
- [S8] https://easyanatomylab.com/sarcomere-diagram
- [S9] https://sketchfab.com/rgmz2015
