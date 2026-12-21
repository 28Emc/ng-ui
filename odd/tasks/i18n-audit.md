# i18n audit

Branch: `chore/i18n-audit` (from `develop` @ `e8fd320`). Documentation and ODD work unit for localization cleanup.

## Specs

- **S1 — Inventory.** Record production components that consume `LocaleService` and components with user-facing hardcoded strings.
- **S2 — Completeness.** Verify every `UiStringKey` has Spanish and English translations.
- **S3 — Corrections.** Replace verified hardcoded visible strings in scoped components with `LocaleService` keys.
- **S4 — Tests.** Add a completeness test and focused component coverage for corrected strings.
- **S5 — Quality.** Run test, lint, format and build; user-facing changes require a changeset.

## Scope

- Inventory + corrections of components identified by the audit.
- No broad redesign or unrelated localization cleanup.

## Tasks

| ID  | Specs | Status |
| --- | ----- | ------ |
| T1  | S1-S2 | done   |
| T2  | S3-S4 | done   |
| T3  | S5    | done   |

## Findings

- `LocaleService` has Spanish and English entries and completeness coverage was added.
- `carousel` visible default labels and position text were hardcoded Spanish and now use locale keys.
- `sidebar` collapse/expand accessible labels were hardcoded Spanish and now use locale keys.
- The audit still identifies other components with caller-provided or catalog/story text; those remain outside this focused correction.

## Evidence

- Focused locale/carousel/sidebar run: 57 passed.
- Full suite: 979 passed / 7 skipped.
- `pnpm lint`, `pnpm format:check`, and `pnpm build` pass.
- Storybook: 282/282 pass locally.
- Generated `styles.css` is stable.
