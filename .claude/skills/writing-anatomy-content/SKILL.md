---
name: writing-anatomy-content
description: Use when writing or editing user-facing text in the 3D Anatomy app - structure labels, Thai or English anatomical terms, descriptions, learning notes, disclaimers, scene status text, attribution, or the term dictionary.
---

# Writing Anatomy Content

## Overview

UI copy is Thai. Anatomical names are bilingual. Every piece of anatomical content carries its source and review status. Unreviewed content is shown as unreviewed. **An agent never marks content as reviewed.**

## Term dictionary entry

```ts
// src/data/terms/<system>.ts
{
  key: "short-head-of-biceps-brachii",
  fma: "FMA37682",                 // copied from isa_parts_list_e.txt, not guessed
  th: "<Thai term from a cited source>",
  en: "Short head of biceps brachii",
  la: "<optional, cited>",
  thSource: "<citation for the Thai term>",
  descriptionTh: "...",
  sources: ["[S5] OpenStax A&P 2e 10.2"],
  reviewStatus: "unreviewed",      // only a recorded human reviewer changes this
}
```

## Rules

- **English and FMA from the source.** Take English names and FMA IDs from the BodyParts3D parts lists (`evaluation/bodyparts3d-4.0-partof/*_parts_list_e.txt`). Do not retype them from memory.
- **Thai terms need a citation.** Cite a Thai anatomy reference or the Royal Society medical glossary (ราชบัณฑิตยสภา). If none is available, show English only and add the term to a "needs Thai term" list. Do not coin a translation.
- **Unknown stays unknown.** Write "ไม่ทราบ" rather than guess species, size, or function.
- **Hedge scale claims.** Use source-supported numbers with units and a citation. Otherwise use "แผนภาพ ไม่ตามมาตราส่วน".
- **No clinical advice.** Content is for learning, so write no diagnosis, treatment, or dosage.
- **Disclaimer text is fixed.** Use DESIGN.md verbatim and do not paraphrase it.
- **Attribution text is fixed.** Use the exact strings required by the license (see AGENTS.md rule 7).

## Thai style

- Use polite, neutral academic register. Avoid casual particles (ครับ/ค่ะ/นะ) in UI.
- On first mention in a description, put the English term in parentheses: "กล้ามเนื้อลาย (skeletal muscle)".
- Use short UI labels: "แยกส่วน" (isolate), "ซ่อน" (hide), "เจาะลึก" (drill down), "ย้อนกลับ" (back), "ลองใหม่" (retry).
- Do not insert spaces inside Thai words. Use a space between Thai and Latin words.

## Review status workflow

`unreviewed` → (qualified reviewer records findings in `evaluation/` or a review log) → `reviewed`. If the content changes after review, set it back to `unreviewed`.

## Common mistakes

- Machine-translating Latin names into Thai → needs a cited source.
- Showing the GLB node name (`Object_8`) as a label.
- Describing the fiber schematic as "real human muscle fiber".
