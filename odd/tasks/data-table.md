# ui-data-table

Branch: `feature/data-table` (from `develop` @ `a970a03`). Delivery: ODD work unit on a Gitflow feature branch. Runner: `pnpm exec ng test ng-ui --watch=false`.

## Specs

- **S1 — Declarative API.** `ui-data-table` is a standalone component with declarative inputs for columns and rows. A separate component is preferred over changing `ui-table` directly.
- **S2 — Columns and rows.** Columns define stable keys, labels, optional sorting/filtering behavior, alignment, and optional custom rendering. Rows render into the table and retain row identity for selection.
- **S3 — Sorting.** Sortable columns toggle ascending/descending and expose accessible sort state. Sorting resets to the first page.
- **S4 — Filtering.** A visible text filter narrows rows across configured searchable fields, with an empty-filter state that can be distinguished from a filtered no-results state.
- **S5 — Selection.** Row selection is opt-in, supports per-row toggles and select-all for the visible page, and emits the selected rows.
- **S6 — Pagination and sticky header.** Pagination is integrated and works against filtered/sorted rows. The header remains sticky within the table's scroll container.
- **S7 — Loading and empty states.** Loading uses skeleton or equivalent non-interactive placeholders; empty and filtered-no-results states are distinguishable.
- **S8 — Accessibility and localization.** Use semantic table markup, accessible labels and sort state, keyboard-operable controls, and localized strings through `LocaleService`.
- **S9 — Delivery surface.** Export public types/component from `public-api.ts`, add unit and a11y coverage, Storybook stories/docs, a changeset, and update the roadmap.
- **S10 — Quality.** Preserve existing behavior and coverage floors. Run test, lint, format, build, analyze, build-storybook and Storybook tests.

## Tasks

| ID  | Specs  | Route  | Status | Evidence                                                                   |
| --- | ------ | ------ | ------ | -------------------------------------------------------------------------- |
| T1  | S1-S2  | inline | done   | Declarative component and public types added                               |
| T2  | S3-S4  | inline | done   | Sorting/filtering specs pass                                               |
| T3  | S5-S7  | inline | done   | Selection, pagination and loading/empty states covered                     |
| T4  | S8-S9  | inline | done   | Locale/a11y, public export, docs and stories added                         |
| T5  | S1-S10 | inline | done   | Full unit, lint, format, build, coverage, analyze and Storybook suite pass |

## Baseline

- Existing `ui-table`, `ui-pagination`, `ui-empty-state`, and `ui-skeleton` focused specs pass: 35 tests.
- Repository baseline before production edits: 932 passed / 7 skipped.
- Final unit suite: 945 passed / 7 skipped.
- Coverage: statements 95.63%, branches 90.96%, functions 92.70%, lines 96.95%.
- Storybook: 272/272 tests pass.

## Out of scope

- Server-side pagination, filtering and sorting APIs.
- Virtualized rows.
- Column resizing/reordering.
- Inline editing.
- Export/download.
- Multi-level/nested table headers.

## Log

### L1 - User decision

The user selected a separate declarative `ui-data-table` component rather than extending `ui-table` or wrapping existing primitives behind an opaque composition.
