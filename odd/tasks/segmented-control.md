# ui-segmented-control

Branch: `feature/segmented-control` (from `develop` @ `809e8bd`). Delivery: ODD work unit on a Gitflow feature branch. Runner: `pnpm exec ng test ng-ui --watch=false`.

## Specs

- **S1 — Declarative API.** `ui-segmented-control` is standalone and declarative: a set of options and a selected value, with two-way binding for the selected value.
- **S2 — Exclusive selection.** Selecting one segment deselects all others and emits/updates the selected value. The default is a valid option or `null` where no value is specified.
- **S3 — Form integration.** The control implements `ControlValueAccessor`, supports disabled state, and participates in Angular forms consistently with existing form controls.
- **S4 — Keyboard and accessibility.** The control uses a labelled radiogroup/option pattern, exposes checked/disabled state, and provides visible focus. Options are reached with Tab and activated with Enter or Space; arrow navigation is not used.
- **S5 — Variants and density.** Optional size and full-width presentation can be provided without changing selection behavior.
- **S6 — Delivery surface.** Export public component/types from `public-api.ts`; add unit/a11y coverage, Storybook stories/docs, a changeset, locale keys if user-facing strings require them, and roadmap/ODD updates.
- **S7 — Quality.** Preserve existing behavior and coverage floors. Run tests, lint, format, build, coverage, analyze, Storybook build/tests and verify generated styles.

## Tasks

| ID  | Specs | Route  | Status |
| --- | ----- | ------ | ------ |
| T1  | S1-S3 | inline | done   |
| T2  | S4-S5 | inline | done   |
| T3  | S6-S7 | inline | done   |

## Baseline

- `develop` is at `809e8bd`.
- Full suite before the work: 945 passed / 7 skipped.
- `pnpm lint` and `pnpm format:check` pass.
- Focused unit/a11y run: 53 tests pass.
- Full suite: 952 passed / 7 skipped.
- Coverage global: statements 95.57%, branches 91.03%, functions 92.42%, lines 96.88%.
- Storybook: 274/274 tests pass.
- Build, bundle analysis and generated stylesheet check completed.

## Out of scope

- Tab panel content/navigation (`ui-tabs`).
- Multiple selection.
- Arbitrary icons or rich option templates in v1.
- Server/client async loading.

## Log

### L1 — Scope

Start with an exclusive selection control sized for compact option groups, using existing radio and tabs patterns as reference.
