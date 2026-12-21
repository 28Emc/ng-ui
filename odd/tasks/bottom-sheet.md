# ui-bottom-sheet

Branch: `feature/bottom-sheet` (from `develop` @ `bdc066a`). Delivery: ODD work unit on a Gitflow feature branch.

## Specs

- **S1 — API.** `ui-bottom-sheet` is standalone and uses a two-way `open` model plus projected header/body/footer content.
- **S2 — Overlay lifecycle.** It uses CDK Overlay, modal backdrop, scroll blocking, Escape/backdrop close, focus restoration and destroy cleanup.
- **S3 — Layout.** The sheet anchors to the bottom of the viewport, supports `compact`, `default` and `tall` heights, and remains usable on narrow screens.
- **S4 — Drag affordance.** A visible grab handle is decorative/accessibility-safe; v1 does not claim pointer drag if it is not implemented.
- **S5 — Footer.** Optional footer projection can be supplied through a directive.
- **S6 — Accessibility.** The panel is a labelled modal dialog, focus is trapped, and opening/closing focus behavior matches overlays.
- **S7 — Delivery.** Export public types/directive/component, unit/a11y coverage, Storybook/docs, changeset and roadmap/ODD updates.
- **S8 — Quality.** Preserve behavior and thresholds; run tests, lint, format, build, coverage, analyze, Storybook build/tests and CSS drift.

## Tasks

| ID  | Specs | Status      |
| --- | ----- | ----------- |
| T1  | S1-S3 | done        |
| T2  | S4-S6 | done        |
| T3  | S7-S8 | in progress |

## Baseline

- `drawer` focused specs should pass before edits.
- Drawer baseline: 9 pass.
- Bottom sheet focused unit/a11y run: 56 pass.
- Full suite: 978 passed / 7 skipped.
- Coverage: statements 95.62%, branches 90.85%, functions 92.45%, lines 96.89%.
- Storybook: 282/282 pass.
- Build, bundle analysis and generated stylesheet check completed.

## Out of scope

- Swipe-to-dismiss gesture.
- Resizable/snapping heights.
- Nested sheets.
- Route-aware mobile navigation.
