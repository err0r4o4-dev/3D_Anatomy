# DESIGN.md: 3D Anatomy Web Application

**Status: proposed (2026-12-14).** Nothing is implemented yet. Update this file from the shipped UI once Phase 1 exists, and mark the decisions that were changed.

## Design principles

1. **The model is the hero.** The 3D canvas fills the viewport. Panels are quiet, collapsible, and never cover the selected structure.
2. **Honesty is visible.** Source, scale, and review status stay on screen. Do not hide them behind a menu or show them only in a modal.
3. **Know where you are.** The scale breadcrumb always shows the current level and the way back.
4. **Thai first, terms bilingual.** UI copy is Thai. Anatomical names show Thai + English (+ Latin when available).
5. **Calm and clinical-adjacent, not clinical.** Use a neutral, precise look. Avoid gore, saturated reds, and game-like effects.

## Layout

### Desktop (≥1024px)

```text
┌──────────────────────────────────────────────────────────────┐
│ Logo   ร่างกาย › กล้ามเนื้อ › เส้นใยกล้ามเนื้อ › ...   [ค้นหา] [TH/EN] │  top bar + scale breadcrumb
├────────────┬───────────────────────────────────┬─────────────┤
│ Structure  │                                   │ Info panel  │
│ tree       │          3D canvas (R3F)          │ name TH/EN  │
│ (systems,  │                                   │ description │
│ show/hide) │                                   │ [เจาะลึก ↓]  │
│            │  ┌──────── scene status ───────┐  │ [แยกส่วน]    │
│            │  │ source · scale · review     │  │             │
├────────────┴──┴─────────────────────────────┴──┴─────────────┤
│ Disclaimer (persistent, small) · Attribution link            │
└──────────────────────────────────────────────────────────────┘
```

### Mobile (<768px)

- The canvas is full screen. The breadcrumb collapses to "‹ back + current level".
- The info panel becomes a bottom sheet with three heights: peek, half, full. The structure tree becomes a separate sheet.
- Touch: one finger orbits, two fingers pinch-zoom/pan, tap selects, long-press isolates.
- Touch targets are at least 44×44 px.

## Core interactions

| Action | Desktop | Mobile | Result |
| --- | --- | --- | --- |
| Select | Click | Tap | Highlight + info panel |
| Isolate | `I` / button | Long-press / button | Others hidden or ghosted at 10% |
| Hide | `H` / tree toggle | Tree toggle | Structure hidden |
| Reset view | `R` / button | Button | Camera to scene default |
| Drill down | "เจาะลึก" button | Same | Transition to next scale scene |
| Back up | Breadcrumb / `Backspace` | Back chevron | Previous scene, selection restored |
| Search | `/` | Search icon | Filter by Thai/English/FMA ID |

Drill-down only appears when a target scene exists for the selected structure. If the target scene is unavailable, show the button disabled with a reason ("ยังไม่มีโมเดลที่ผ่านการตรวจสอบ").

## Scene states

Every scene implements all of these states. There must be no silent fallback.

| State | Shown when | UI |
| --- | --- | --- |
| Loading | Asset fetching/decoding | Progress, the scene name, cancel/back |
| Ready (reviewed) | Asset accepted + reviewed | Status chip: green "ตรวจสอบแล้ว" |
| Ready (unreviewed) | Asset accepted, review pending | Amber chip "ยังไม่ผ่านการตรวจทาน" |
| Schematic prototype | Schematic candidate | Amber chip + full schematic disclaimer banner |
| Unavailable | No accepted asset | Empty state explaining why + back action. No placeholder geometry. |
| Load error | Network/decode failure | Error message + **Retry** + back |

Schematic disclaimer text (TH + EN, verbatim EN from the assessment):
> แบบจำลองเชิงแผนภาพเพื่อการศึกษา ยังไม่ได้ตรวจสอบความถูกต้องทางกายวิภาคและขนาดจริง ไม่ใช้เพื่อการรักษา
> Educational schematic prototype. Anatomical accuracy and physical scale have not been verified. Not for clinical use.

## Scale transitions

- Run a short camera dolly into the selected structure (≤600 ms), then a cross-fade to the next scene. Respect `prefers-reduced-motion` and use an instant cut when it is set.
- The new scene shows a one-line context note: "แสดงความสัมพันธ์เชิงการศึกษา ไม่ใช่ตัวอย่างชิ้นเดียวกัน" (educational relationship, not the same specimen).
- The scale statement updates with the scene, e.g. "หน่วย: มม. (ตามแหล่งข้อมูล)" or "แผนภาพ ไม่ตามมาตราส่วน".

## Visual system (tokens)

```css
:root {
  /* surfaces */
  --bg: #0f1419;          /* canvas backdrop, dark neutral */
  --surface: #171d24;
  --surface-raised: #1f2730;
  --border: #2b3540;
  /* text */
  --text: #e6edf3;
  --text-muted: #9aa7b4;
  /* accents */
  --accent: #4fb3bf;      /* selection / primary action (teal) */
  --accent-hover: #6cc6d0;
  /* status */
  --status-reviewed: #3fb27f;
  --status-pending: #e0a43a;
  --status-error: #e5534b;
  /* type */
  --font-ui: "IBM Plex Sans Thai", "Noto Sans Thai", system-ui, sans-serif;
  --font-latin-term: "IBM Plex Sans", system-ui, sans-serif;
  --radius: 8px;
}
```

- The default theme is dark because it gives good contrast for 3D models. Provide a light theme later with the same token names.
- Selection highlight is an emissive accent tint plus an outline. Never recolor the structure in a way that suggests pathology.
- Body text is 16px with Thai line-height 1.6, which Thai needs because of its stacked vowels and tone marks. English terms use the Latin font in a muted second line.
- All text/UI contrast must be ≥ 4.5:1 (WCAG AA). Status is never shown by color alone: always pair the color with a label.

## Accessibility

- The structure tree is the accessible equivalent of the canvas. Every selectable mesh appears in it, and selecting from the tree selects in 3D.
- Keyboard operable throughout. The canvas has focus handling and announces selection via `aria-live`.
- The breadcrumb is a `nav` with `aria-current` on the current level.
- Reduced motion is respected for transitions and auto-rotate.

## Out of scope for v1

Annotations by users, quizzes, AR/VR, accounts, and clinical imaging (DICOM).
