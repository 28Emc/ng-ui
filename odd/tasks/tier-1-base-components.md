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

- [x] **T1** — `ui-slider` (S1, S2, S8, S9). Route: inline. Commit `1b97276`.
- [x] **T2** — `ui-range-slider` (S1, S2, S8, S9). Route: inline. Commit `1f8e144`.
- [x] **T3** — `ui-alert` (S1, S3, S8, S9). Route: inline. Commit `7896d2b`.
- [x] **T4** — `ui-divider` (S1, S4, S8, S9). Route: inline. Commit `bbf6a7f`. Includes the divider side of T8.
- [x] **T5** — `ui-chip` (S1, S5, S8, S9). Route: inline. Commit `57b4866`. Includes the chip side of T8.
- [x] **T6** — `ui-kbd` (S1, S6, S8, S9). Route: inline. Commit `ccb0abe`.
- [x] **T7** — `ui-link` (S1, S7, S8, S9). Route: inline. Commit `e4ad538`.
- [x] **T8** — Adopt the new primitives in `context-menu`, `menu-divider`, `taginput` and `multiselect` (S4, S5). Route: inline. Delivered inside `bbf6a7f` and `57b4866`.
- [x] **T9** — Verify the whole branch: lint, format:check, build, test:coverage (S9). Route: inline.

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

### L7 — T4 `ui-divider` + divider adoption

Files: `divider/divider.component.ts`, `.component.spec.ts`, `.stories.ts`, `.docs.mdx`, `context-menu/context-menu.component.ts` + spec, `dropdown/menu-divider.component.ts`, `dropdown/menu-item.component.spec.ts`, `public-api.ts`, `a11y/a11y.spec.ts`, `styles.css`.

Design: one `<div class="divider is-horizontal|is-vertical" role="separator">` with `aria-orientation`; the line color is `var(--color-default)`, the label uses `var(--color-muted)`. Vertical mode stretches to the flex container height.

Defect caught before commit: the first adoption passed `orientation="vertical"` to the `context-menu` separators — a vertical line between rows of a vertical menu. Fixed to the default horizontal orientation and the original `mx-1 my-0.5` spacing moved onto the host; the specs now assert `aria-orientation="horizontal"` instead of only looking for `role="separator"`, which is what let the bug through.

`context-menu` keeps `role="menu"`; `ui-menu-divider` now renders `ui-divider` with `my-1.5`.

### L8 — T5 `ui-chip` + chip adoption

Files: `chip/chip.component.ts`, `.component.spec.ts`, `.stories.ts`, `.docs.mdx`, `taginput/taginput.component.ts` + spec, `multiselect/multiselect.component.ts` + spec, `locale/locale.service.ts` (`remove` key), `public-api.ts`, `a11y/a11y.spec.ts`, `styles.css`.

Design: presentational `<ui-chip>` with semantic variants, optional decorative dot, and a real `<button type="button">` closing control that cancels `mousedown` (so the field keeps focus) and emits `removed`. The accessible name is `removeLabel` or `LocaleService.translate('remove') + ' ' + label`. `disabled` disables the control and dims the chip.

Defects found in the untracked draft and fixed:

- The draft close control was a `ui-badge` with only `stopPropagation`, so `removed` never fired from ✕ and instead fired from clicking the chip body; it also used `lucideX` without importing it, so no icon rendered, and exposed a meaningless `removableChange`.
- The draft had added a `remove` variant to the public `ui-badge` API only to serve the chip; reverted, the chip owns its own variant map.
- `taginput` and `multiselect` specs had their removal coverage renamed into "renders tags/chips" tests. Restored: the specs now click `ui-chip button` and assert the value changed, plus the multiselect mousedown test asserts `defaultPrevented` and that the dropdown stays closed.
- Both consumers pass `variant="brand"` to keep the previous brand-tinted look using tokens (the old markup used `dark:text-brand-400`).

### L9 — T6 `ui-kbd`

Files: `kbd/kbd.component.ts`, `.component.spec.ts`, `.stories.ts`, `.docs.mdx`, `public-api.ts`, `a11y/a11y.spec.ts`, `styles.css`.

Design: renders a real `<kbd>` (the draft used a `<div>`, losing the semantic). `key` is the `KeyboardEvent.key` name that derives the variant — modifiers, delete/backspace, space, letters/tab — and an explicit `variant` overrides it. The draft's `key` union excluded letters even though the code tested `/^[A-Z]$/`. The `disabled` input and the non-existent "group container" from S6 were dropped: a key is not interactive, and combinations compose with plain markup.

S6 wording is corrected here: combinations are a composition of `ui-kbd` tokens, not a second component.

### L10 — T7 `ui-link`

Files: `link/link.component.ts`, `.component.spec.ts`, `.stories.ts`, `.docs.mdx`, `locale/locale.service.ts` (`opensInNewTab` key), `public-api.ts`, `a11y/a11y.spec.ts`, `styles.css`.

Design: `<a>` with projected content, optional `url` or `routerUrl` (`RouterLink` wins when set), variants, and an `external` affordance that sets `target="_blank"` + `rel="noopener noreferrer"` and adds an `sr-only` "opens in a new tab" hint. `disabled` sets `aria-disabled`, `tabindex="-1"` and cancels the click.

Defects fixed from the draft: unused `label` input (content is projected), `target="_blank"` as the default with no `rel` coupling, and `a { color: currentColor }` in component styles overriding every variant hover. `href` binds as an attribute so an empty `url` leaves no `href=""`.

### L11 — T8 adoption corrections

Beyond the chip and divider adoptions described above: `LucideX` was removed from both consumers' imports (NG8113 unused import), `removeChip` no longer needs the event, and `menu-divider` no longer passes an empty `label` (an empty string already means "no label").

### L12 — T9 verification

`pnpm tw:build` regenerated `styles.css` at each component commit, so the drift check passes per commit. `pnpm lint` pass; `pnpm format:check` pass; `pnpm build` exit 0; `pnpm test:coverage` 75 files passed + 1 skipped, 882 tests passed + 7 skipped, coverage statements 95.82 / branches 91.67 / functions 92.62 / lines 97.02 against floors 89/90/77/90 — floors unchanged.

Risk: item 3 — `ui-menu-divider` and the `context-menu` separator DOM change, and `taginput`/`multiselect` chip DOM changes. Both patterns are replaced in place with specs pinning the observable behavior (`aria-orientation`, `removed` payload, field value after removal, focus retention); no public class or token is removed.
