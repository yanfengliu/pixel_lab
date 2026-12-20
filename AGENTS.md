# AGENTS.md — pixel_lab

## What this is

Browser-based tool for slicing 2D pixel-art sprite sheets and animated GIFs into game-ready animation frames, with built-in pixel drawing tools.

Engine-agnostic export: atlas PNG + JSON manifest + per-frame PNGs bundled as a ZIP; projects save and reopen as self-contained `.pixellab.json`. Runs entirely in the browser — files never leave the machine.

Stack: Vite + TypeScript + React + Zustand + Vitest.

<!-- FLEET-CANON:BEGIN sha=bbfd89b7be50 generated from ../fleet/FLEET.md by `npm run sync-canon` — do not edit inside this block; this repo's own rules go in docs/policies/local-rules.md -->
## Fleet constitution

Shared rules for `github/` repos (`../fleet/FLEET.md`); repo rules live in `docs/policies/local-rules.md` and cannot weaken these limits. [R13]

- Work directly on `main` in the primary checkout (no side branches or linked worktrees); check status before editing, commit only your paths, and never revert or overwrite others' work. [R7]
- Commit and push directly to `main` in small coherent units; ask before force-pushing, rewriting history, deploying/publishing, major architecture/dependency/format/security changes, external actions, or editing fleet/local rules (propose in `../fleet/canon-candidates.md`). [R8, R14]
- Pass fast checks on intermediate commits and full gates before pushing; inspect outgoing commits first and follow CI to completion. [R14, R15]
- Batch independent reads. Script mechanical work or use lower effort. Back off after empty polls. Trim stale context at milestones, keeping evidence. [R5, R6]
- For substantial or high-risk changes, use independent review when available. Review the exact revision against the task's criteria; `../fleet/docs/skills/multi-cli-review.md` provides the review mechanics. [R10]
- Desktop-only unless specified; verify visual work headlessly at full resolution; stop after 5 failed attempts at one root cause. [R11, R16]
- Encode invariants and owner defects as tests/lints (record owner defects in `docs/learning/defect-register.md`); keep raw output ignored, no binaries >512 KiB or files >1 MiB, no `docs/devlog/`; keep multi-session plans/reviews in `docs/work/`. [R9, R17, R23, R24]
- Node 24 baseline; plain words, one line per paragraph. Reviewers never hardcode CLI versions or model IDs; use the latest flagship model at highest thinking effort with fallback per `../fleet/docs/skills/multi-cli-review.md`. [R25, R28, R29]
<!-- FLEET-CANON:END -->

## Gates

`npm test` · `npm run typecheck` · `npm run build` — all three before every code commit; only affected tests while iterating. There is no lint script; `npm run smoke` (drawing smoke test) exists as an extra check. Dependency audit gate: `npm audit --audit-level=high` (full tree and `--omit=dev`).

## Invariants & boundaries

- TDD for behavior changes: tests first, testing the contract (app experience and mechanisms), not the code.
- File size: keep every `src/` file under 500 LOC (hard ceiling 1000, legacy ratchet in `test/architecture/loc-budget.test.ts`).

## Conventions

- Changelog `docs/changelog.md` + `package.json` version (external audience, migration focus): bump `c` per non-breaking change, `b` (reset `c`) per breaking change, `a` only when the user says so; one bump per coherent shipped change; pure refactors/doc sweeps bump nothing.
- Architectural decisions live in `docs/architecture/decisions.md` (live-edited in place when superseded).
- Lessons: `docs/learning/lessons.md` paired with `docs/learning/lessons-evidence.md` (`test/lessons-pairing.test.ts`); code lessons need a real test node id.
- README updates when public surface or user-visible features change.
