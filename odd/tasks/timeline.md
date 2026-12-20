# ui-timeline

Branch: `feature/timeline` (from `develop` @ `113f73d`). Delivery: ODD work unit on a Gitflow feature branch. Runner: `pnpm exec ng test ng-ui --watch=false`.

## Specs

- **S1 — Declarative API.** `ui-timeline` is standalone and declarative; consumers provide ordered items with stable identity and visible content.
- **S2 — Item model.** Each item supports title, optional description, timestamp/label, status variant, icon or avatar presentation, and optional content.
- **S3 — Rendering.** Items render in chronological source order with a vertical rail, semantic list structure and visually distinct markers.
- **S4 — Layout variants.** Horizontal and vertical layouts are supported, with vertical as default and responsive behavior that remains usable on narrow screens.
- **S5 — States.** Loading/empty states are explicit, and timeline items can be marked active/completed/neutral through existing theme/status tokens.
- **S6 — Accessibility.** Semantic lists/headings, accessible labels and non-color-only status cues; decorative rails/icons are hidden where appropriate.
- **S7 — Delivery surface.** Public component/types exported from `public-api.ts`; unit/a11y coverage, Storybook stories/docs, Changeset and roadmap/ODD updates.
- **S8 — Quality.** Existing behavior and coverage floors stay green; run tests, lint, format, build, coverage, analyze, Storybook build/tests and CSS drift check.

## Tasks

| ID  | Specs | Route  | Status |
| --- | ----- | ------ | ------ |
| T1  | S1-S3 | inline | done   |
| T2  | S4-S5 | inline | done   |
| T3  | S6-S8 | inline | done   |

## Baseline

- Reusable primitive specs (`avatar`, `badge`, `tree-view`, `icon`) pass: 35 tests.
- `develop` is synchronized at `113f73d`.
- Focused timeline/a11y run: 54 tests pass.
- Full suite: 959 passed / 7 skipped.
- Coverage: statements 95.61%, branches 90.97%, functions 92.45%, lines 96.89%.
- Storybook: 277/277 pass.
- Build, bundle analysis and generated stylesheet check completed.

## Out of scope

- Interactive drag/reorder.
- Nested/recursive timelines.
- Virtualization.
- Date grouping/calendar semantics.
- Server-side loading/pagination.

## Log

### L1 — Scope

Add a focused activity/history timeline component rather than extending `ui-tree-view`; reuse existing visual primitives and theme/status tokens.
