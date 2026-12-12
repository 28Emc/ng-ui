# Tier 1 base components

Objective: fill the six base holes in the catalog (slider/range-slider, alert, divider, chip, kbd, link) so composition stops being duplicated by consumers.
Branch: `feature/tier-1-base-components` · Delivery: work-unit commits on the feature branch · Runner: `pnpm exec ng test ng-ui`

## Specs

- **S1** — Scope is the Tier 1 map in `docs/FUTURE_IMPLEMENTATIONS.md` §3 plus `ui-range-slider` from item 1. Authorized by: "Ok, prosigamos entonces." and "El elemento nro. 8 no se realizará de momento. El resto si hay que mapearlo."
- **S2** — `ui-slider`: a numeric single-value control with `min`/`max`/`step`, form-control support, keyboard operation from the native range input, field-context wiring (`aria-describedby`, `aria-invalid`, `aria-required`), `sm | md | lg` sizes, and a visible filled track plus focus ring in both themes. No hardcoded colors: tokens only.
- **S3** — `ui-alert`: persistent in-page feedback for `info | success | warning | danger`, optional title, dismissible with an accessible close label, `role` announced once (no nested live regions), icon per variant. Reuses `ui-badge` color pairs and `LocaleService` for the close label.
- **S4** — `ui-divider`: horizontal/vertical separator with optional centered label; replaces the hand-rolled `h-px bg-border-default` and `border-t border-default` markup in `context-menu` and `menu-divider`.
- **S5** — `ui-chip`: presentational chip (removable, optional icon, selectable) that `taginput` and `multiselect` can adopt, removing the duplicated `inline-flex items-center gap-1 rounded-md bg-brand-500/10 ...` markup.
- **S6** — `ui-kbd`: inline keyboard key token, with a group container for combinations.
- **S7** — `ui-link`: anchor-based link with `routerLink` support, external-link affordance, variants, and focus ring. Uses `<a>`, never a button.
- **S8** — Every component ships `<name>.component.ts`, `.component.spec.ts`, `.stories.ts`, `.docs.mdx`, an export in `public-api.ts`, and a host in `a11y/a11y.spec.ts` when interactive. New user-visible strings go through `LocaleService`.
- **S9** — No existing behavior regresses: `lint`, `format:check`, `build`, and `test:coverage` stay green and coverage stays above the `angular.json` floor (statements 89 / branches 90 / functions 77 / lines 90).

## Tasks

- [x] **T1** — `ui-slider` (S1, S2, S8, S9). Route: inline.
- [x] **T2** — `ui-range-slider` (S1, S2, S8, S9). Route: inline.
- [x] **T3** — `ui-alert` (S1, S3, S8, S9). Route: inline.
- [ ] **T4** — `ui-divider` (S1, S4, S8, S9). Route: inline.
- [ ] **T5** — `ui-chip` (S1, S5, S8, S9). Route: inline.
- [ ] **T6** — `ui-kbd` (S1, S6, S8, S9). Route: inline.
- [ ] **T7** — `ui-link` (S1, S7, S8, S9). Route: inline.
- [ ] **T8** — Adopt the new primitives in `context-menu`, `menu-divider`, `taginput` and `multiselect` (S4, S5). Route: inline.
- [ ] **T9** — Verify the whole branch: lint, format:check, build, test:coverage (S9). Route: inline.

## Log

### L1

"Ok, prosigamos entonces. Recuerda aplicar gitflow en ingles para mantener ordenados los cambios."

### L2

Gitflow applied: work happens on `feature/tier-1-base-components`, commits in English Conventional Commits. `main` stays at the docs-sync state.

### L3

Existing conventions read before writing: `button.component.ts` (variants, sizes, density, focus ring), `input.component.ts` + `field-base.ts` + `field-context.token.ts` (CVA, field wiring), `rating.component.ts` (model + CVA, keyboard), `badge.component.ts` (semantic color pairs), `locale.service.ts` (`UiStringKey`), `a11y.spec.ts` (host + `expectClean` pattern), `button.stories.ts` / `button.docs.mdx` (Spanish docs prose, English identifiers).

### L4 — T1 `ui-slider`

Files: `slider/slider.component.ts`, `slider.component.spec.ts`, `slider.stories.ts`, `slider.docs.mdx`, `public-api.ts`, `a11y/a11y.spec.ts`.

Design: native `<input type="range">` so keyboard/step/role come from the platform; custom component CSS targets the track/thumb pseudo-elements with theme variables (`--color-brand-500`, `--color-surface-2`, `--color-default`) — no hex. `model()` + full `ControlValueAccessor`; `writeValue()` clamps to `[min,max]`; `FIELD_CONTEXT` drives `aria-describedby/required/invalid`.

Two defects caught before commit:

- CSS specificity: `.is-sm/.is-md/.is-lg/.is-invalid` (0,1,0) lost to `input[type='range']` (0,1,1), so sizes and the danger track silently never applied. Fixed by scoping those rules as `input[type='range'].is-*`.
- The spec initially asserted one-way `[ngModel]` re-pushing a later model change; Angular only pushes the initial model and user-driven changes into a custom CVA, so the progress test was rewritten to drive `writeValue()` and min/max via inputs.

Evidence: `slider.component.spec.ts` 10/10 pass; `a11y.spec.ts` 37/37 pass (slider host clean); `pnpm lint` pass; `pnpm format:check` pass; `pnpm build` exit 0 with `styles.css` unchanged (no new Tailwind class shipped); `pnpm test:coverage` 69 files / 828 tests passed, statements 95.78 / branches 91.34 / functions 92.48 / lines 97.02 against floors 89/90/77/90.

Risk: none — new additive component, no existing behavior touched, `styles.css` byte-stable.

### L5 — T2 `ui-range-slider`

Files: `range-slider/range-slider.component.ts`, `.component.spec.ts`, `.stories.ts`, `.docs.mdx`, `public-api.ts`, `a11y/a11y.spec.ts`, and `locale/locale.service.ts` (`rangeStart` / `rangeEnd` keys, es + en).

Design: two overlaid native `<input type="range">` inputs (thumb-only pointer events) over a custom track/fill, so each thumb keeps native keyboard, `step` and `slider` role. Value is a `[start, end]` tuple via `model()` + CVA; `writeValue()` normalizes order and clamps to `[min,max]`; each thumb clamps against the other; the fill's `left`/`right` are percentages of the range. Aria strings resolve from `LocaleService` unless `startLabel`/`endLabel` override them.

Findings while writing tests:

- The test environment injects `LOCALE_ID=en-US`, so `LocaleService.translate` returns English here; the spec compares against `LocaleService.translate(...)` instead of hardcoding Spanish.
- jsdom serializes `left: 30.00%` as `30%`, so percentage assertions parse with `parseFloat` + `toBeCloseTo`.
- `aria-invalid` moved off the `role="group"` wrapper onto the two native inputs (the real form controls); the wrapper keeps the visual `is-invalid` class.

Evidence: `range-slider.component.spec.ts` 12/12 pass; combined range + `a11y.spec.ts` run 50/50 pass (range host clean); `pnpm lint` pass; `pnpm format:check` pass; `pnpm build` exit 0 with `styles.css` unchanged.

Risk: none — new additive component plus two additive locale keys; no existing behavior touched, `styles.css` byte-stable.

### L6 — T3 `ui-alert`

Files: `alert/alert.component.ts`, `.component.spec.ts`, `.stories.ts`, `.docs.mdx`, `public-api.ts`, `a11y/a11y.spec.ts`.

Design: single live region per alert — `role="status"` for `info`/`success` and `role="alert"` for `warning`/`danger`; the icon is `aria-hidden`, so nothing is nested. Reuses the badge semantic color pairs (`*-strong`, `*/10`) plus `border-*/30` tints; close label resolves from `LocaleService.translate('close')` unless `closeLabel` overrides it; `dismissed` is a `void` output and the internal `closed` signal removes the region from the DOM.

First component that adds genuinely new Tailwind utilities (`border-info/30`, `border-success/30`, `border-warning/30`, `border-danger/30`, `bg-warning/10`, `hover:bg-fg/5`), so `pnpm build` regenerated `styles.css` — confirmed all six tokens are present in the artifact and committed with the component.

Evidence: `alert.component.spec.ts` 8/8 pass; alert + `a11y.spec.ts` 47/47 pass (alert host clean); `pnpm lint` pass; `pnpm format:check` pass; `pnpm build` exit 0 with the expected additive `styles.css` update.

Risk: item 3 (additive changes to the published `styles.css` surface) — mitigated because the change only adds classes the new component requires; no existing class or variable is removed.
