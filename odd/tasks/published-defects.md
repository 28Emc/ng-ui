# Published defects — accept guard, deterministic ids, non-overridable strings

Branch: `fix/published-defects` · Delivery: single PR · Test runner: `pnpm test` (Vitest via `@angular/build:unit-test`, jsdom)

Three defects already shipped in 1.4.x. All three are invisible to the current suite, which is why they survived to npm.

## Specs

**S1 — `ui-file-upload` must survive an explicit `undefined` for `accept`.**
`FileUploadComponent.accept` is `input<string[]>(['image/*', 'application/pdf'])`. A binding `[accept]="undefined"` overrides the default, and the template calls `accept().join(',')`, which throws `TypeError: Cannot read properties of undefined`. Required: no throw, and the rendered `<input type="file">` carries no `accept` attribute. Array values keep rendering as a comma-joined string.

**S2 — generated ids are deterministic and shared.**
Library source must contain zero `Math.random().toString(36)` calls. Every generated element id and internal record id comes from one `uid(prefix)` utility that returns `prefix-N` with a process-scoped counter, so a server render and its client hydration produce the same ids for the same component order. Existing prefixes (`ui-tab`, `ui-accordion-title`, `ui-expandable-trigger`, `ui-expandable-body`, `ui-form-section-title`, `ui-radio-group`, `ui-radiogroup-label`) are preserved.

**S3 — every non-overridable user-visible string goes through `LocaleService`.**
Template literals and validation messages that a consumer cannot override must resolve via `LocaleService.translate()`. Under the default `es-PE` locale the rendered text must be identical to today's, so no existing consumer sees a change; `en` renders English. Interpolated messages (`Máximo N etiquetas`, `· Máx 5 MB`, `posición 1`) take a params argument instead of string concatenation.

Out of scope, deliberately: `input()` defaults such as `table.emptyMessage` or `carousel.prevLabel`. A consumer can already override those, so they are API polish, not a defect.

**S4 — no regression in the quality gates.** `lint`, `format:check` on touched files, `build` with no `styles.css` drift, `test:coverage` at or above statements 89 / branches 90 / functions 77 / lines 90, and `test:storybook` green. No existing assertion may be deleted or skipped to make a run pass.

## Tasks

| ID  | Scope                                                                         | Specs  | Route  | Evidence |
| --- | ----------------------------------------------------------------------------- | ------ | ------ | -------- |
| T1  | `accept` guard in `file-upload.component.ts` + spec                           | S1, S4 | inline | —        |
| T2  | `utils/uid.ts` + spec, replace 8 `Math.random` sites                          | S2, S4 | inline | —        |
| T3  | `LocaleService` keys + `translate()` params, route 22 non-overridable strings | S3, S4 | inline | —        |

Risk lines: T1 and T2 `Risk: item 3` (generated ids are DOM contract consumed by `aria-controls`; `accept` is a public input). T3 `Risk: item 3` (user-facing strings are contract; additive-only by keeping `es` output byte-identical). T2 also `item 6` at the start, since no test pinned the old id source.

## Log

L1 (user, verbatim): "Dale, primero arranca resolviendo los bugs y despues pasas por lo demás."

L2 (evidence, 2026-12-13): direct audit of `projects/ng-ui/src/lib` found the hardcoded set is larger than the 3 components first reported: `timepicker` (4), `combobox` (2), `multiselect` (2), `table` (2), `pagination` (2), `password-strength-meter` (3), `breadcrumb` (1), `otp-input` (1), `file-upload` (3), `taginput` (2) = 22 sites. Scope widened to the whole class and documented here before writing code.

L3 (evidence, 2026-12-13): the 8 `Math.random().toString(36)` sites live in `expandable-card` (×2), `file-upload`, `form-section`, `toast.service`, `radio-group`, `tab`, `accordion-item`. `tab.component.ts` wraps it in a `computed()`, so the id is stable per instance but still differs between server and client render.
