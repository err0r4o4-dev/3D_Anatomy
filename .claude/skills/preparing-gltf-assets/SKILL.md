---
name: preparing-gltf-assets
description: Use when converting BodyParts3D OBJ files or other models to GLB, compressing or optimizing glTF (Draco, Meshopt), splitting or merging meshes, validating GLB files, or adding or changing entries in the 3D Anatomy asset manifest.
---

# Preparing glTF Assets

## Overview

Every shipped GLB can be reproduced from a hashed source by a script. Each one keeps meaningful node names and has a manifest entry carrying the provenance, rights, scale, and review fields. **REQUIRED:** the asset must already have a gate status from `evaluating-anatomy-assets`. This skill prepares files and does not accept them.

## Pipeline

```text
source archive (SHA256 recorded, git-ignored)
  → scripted conversion (OBJ → glTF, one node per structure, name = FMA ID or reviewed key)
  → optimization (dedupe, weld, simplify only with a recorded ratio, Draco OR Meshopt)
  → validation (gltf-validator: 0 errors; warnings reviewed)
  → output to public/assets/<scene>/<name>.glb  (only if gate status allows)
  → manifest entry + hash
```

## Rules

- **Conversion is code, not hand edits.** Put the scripts in `scripts/assets/` and make them deterministic. Do not hand-edit geometry in Blender for shipped files unless the steps are recorded.
- **Keep identity.** BodyParts3D OBJ files are named by element file ID (`FJ1252.obj`), not FMA ID. Name each node by its FJ ID. Map FJ → FMA concepts with `*_element_parts.txt` (columns: concept id, name, element file id). The mapping is many-to-many: one FMA concept can span several FJ files, and an FJ file can belong to several concepts (e.g. "biceps brachii" and "muscle of upper limb"). Select subsets by walking `*_inclusion_relation_list.txt` from a root concept (e.g. `FMA5022` muscle organ in IS-A). Display names come from the term dictionary, not from node names.
- **Units.** BodyParts3D OBJ headers say mm. Keep mm in the source and record any scale transform in the manifest. Schematic assets get `scale: "schematic-not-to-scale"`.
- **Simplification changes anatomy.** Record the ratio for every structure that gets decimated, and keep small structures (nerves, vessels) separately reviewable.
- **New tools need approval.** `@gltf-transform/cli` / `obj2gltf` are not installed. Ask before adding them.
- **Never overwrite** source archives or existing evaluation output.

## Manifest entry (required fields)

```ts
// src/data/asset-manifest.ts
export interface AssetEntry {
  id: string;                    // stable key, e.g. "gross-musculoskeletal"
  scene: "gross" | "fiber" | "myofibril" | "sarcomere";
  file: string;                  // public path
  sha256: string;                // of the shipped GLB
  sourceSha256: string;          // of the source archive/file
  source: { url: string; creator: string; retrieved: string };
  license: { id: string; attribution: string };
  rightsStatus: "verified" | "pending" | "blocked";
  species: string | "unknown";
  provenanceType: "measured" | "reconstruction" | "schematic";
  scale: { unit: "mm" | "um" | "nm" } | "schematic-not-to-scale";
  reviewStatus: "reviewed" | "unreviewed";
  nodeMapping: Record<string, string>; // node name → term key
}
```

A Vitest test must fail when any field is missing or when `rightsStatus !== "verified"` for a file under `public/assets/`.

## Verify

1. Run the validator (README.md one-liner) and get 0 errors.
2. Recompute the hash and check it matches the manifest.
3. Count nodes before and after conversion. Missing structures must be explained.
4. Check the file size and record it in the PR/report.

## Common mistakes

- Merging meshes inside the GLB breaks selection, so keep one node per selectable structure in the asset. Reduce draw calls at runtime instead (BatchedMesh; see `building-r3f-anatomy-scenes`).
- Draco-compressing without a decoder in the loader → configure `useGLTF` with the decoder path.
- Committing raw OBJ/zip → git-ignored on purpose.
