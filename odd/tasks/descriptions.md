# ui-descriptions

Branch: `feature/descriptions` (from `develop` @ `0df6784`). Delivery: ODD work unit on a Gitflow feature branch.

## Specs

- **S1 — Declarative API.** `ui-descriptions` is standalone and declarative. Consumers provide entries with a label and value.
- **S2 — Semantic layout.** The component uses a description list (`dl`, `dt`, `dd`) and renders labels and values in a responsive grid.
- **S3 — Presentation.** Supports title/subtitle, 1–4 column layouts, bordered/unbordered variants and optional entry descriptions.
- **S4 — Values.** Values accept primitive text/numbers or Angular templates selected through projection; v1 includes declarative text values and optional `render` values.
- **S5 — Accessibility.** Labels and values have semantic association, decorative borders do not affect structure, and no data is conveyed by color alone.
- **S6 — Delivery surface.** Export public types/component from `public-api.ts`; add unit/a11y coverage, Storybook, docs, changeset and roadmap/ODD updates.
- **S7 — Quality.** Preserve existing behavior and coverage floors; run tests, lint, format, build, coverage, analyze, Storybook build/tests and CSS drift check.

## Tasks

| ID  | Specs | Route  | Status |
| --- | ----- | ------ | ------ |
| T1  | S1-S4 | inline | done   |
| T2  | S5-S6 | inline | done   |
| T3  | S7    | inline | done   |

## Baseline

- `card` and `table` focused specs: 33 pass.
- Baseline full suite: 959 passed / 7 skipped.
- Focused descriptions/a11y run: 55 tests pass.
- Full suite: 966 passed / 7 skipped.
- Coverage: statements 95.64%, branches 90.93%, functions 92.47%, lines 96.91%.
- Storybook: 279/279 pass.
- Build, bundle analysis and generated stylesheet check completed.

## Out of scope

- Editable description fields.
- Server-driven loading/pagination.
- Arbitrary nested layouts.
- Table behavior or key-value sorting.
