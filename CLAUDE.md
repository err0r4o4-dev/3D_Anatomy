# CLAUDE.md: 3D Anatomy Web Application

@AGENTS.md

## Claude Code specifics

- `AGENTS.md` (imported above) is the canonical project rule set. Put project rules there, not here, so all agents share them.
- Project skills live in `.claude/skills/`. Before running a matching task, load the relevant one and say which one you are using.
  - Asset candidates, downloads, rights → `evaluating-anatomy-assets`
  - GLB conversion/validation/manifest → `preparing-gltf-assets`
  - R3F viewer or scene code → `building-r3f-anatomy-scenes`
  - Labels, Thai/English copy, disclaimers → `writing-anatomy-content`
- Phase 1 (app scaffold + gross prototype) was authorized by the user on 2026-12-14. Phase 0 gates (license, anatomy review) are still open, so do not move any asset into `public/assets/`. Ask before adding dependencies that are not in the AGENTS.md stack table.
- Reply to the user in Thai. Project documents and code stay in English. UI copy is Thai with English terms.
- Use PowerShell syntax for commands on this Windows machine.
