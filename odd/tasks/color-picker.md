# ui-color-picker

Branch: `feat/color-picker` (from `main` @ `b6220ad`). Delivery: slice per work unit, `ask-on-risk`. Runner: `pnpm test` (Vitest via `@angular/build:unit-test`, jsdom).

## Specs

**S1 — Color conversion layer.** `projects/ng-ui/src/lib/utils/color.ts` gains a round-trip parser and formatter:

- `parseColor(input: string): Rgba | null` accepts `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb(r,g,b)`, `rgba(r,g,b,a)`, `hsl(h,s%,l%)`, `hsla(h,s%,l%,a)`; alpha defaults to `1`; invalid input returns `null`.
- `formatColor(color: Rgba, format: ColorFormat): string` emits `hex` (`#rrggbb`, or `#rrggbbaa` when `a < 1`), `rgb` (`rgb(r, g, b)` / `rgba(r, g, b, a)`), or `hsl` (`hsl(h, s%, l%)` / `hsla(...)`).
- `rgbaToHsla` / `hslaToRgba` round-trip within 1 unit per channel.
- Existing exports keep today's behavior exactly: `parseHexColor` stays 6-digit-only (returns `null` for `#abc` and for `rgb(...)`), and `relativeLuminance`, `contrastWithWhite`, `ensureContrast` are untouched.

**S2 — Form control.** `ui-color-picker` is standalone and implements `ControlValueAccessor` with `NG_VALUE_ACCESSOR`:

- `value = model<string>()`, `format = input<ColorFormat>('hex')`, `presets = input<string[]>([])`, `showAlpha = input(false, { transform: booleanAttribute })`, `disabled` (same transform), `invalid` (same transform), `id`, `name`, `ariaLabel`.
- Value crosses the CVA boundary as a string in the configured `format`; `writeValue` accepts any string `parseColor` understands and falls back to `#000000` for `null`/invalid; `setDisabledState` disables the trigger and every control in the panel.

**S3 — Trigger.** A real `<button type="button">` with `aria-haspopup="dialog"`, `aria-expanded` reflecting the panel state, a swatch showing the current color (checkerboard behind it when alpha < 1) and the formatted value as its visible text. Its accessible name is `ariaLabel()` when provided, otherwise `LocaleService.translate('colorPickerOpen')`.

**S4 — Panel.** Opens in a CDK overlay anchored to the trigger (`flexibleConnectedTo`, flip to top, `scrollStrategies.close()`):

- native `<input type="range">` for hue (0–360), saturation (0–100) and lightness (0–100), plus alpha (0–100) only when `showAlpha()`; keyboard operation comes from the native control, no custom key handling;
- a text `<input>` bound to the current `format` that accepts typed colors and ignores invalid input without throwing;
- presets render as `<button type="button">` swatches, each `aria-label` = the preset value;
- Escape and outside pointer close the panel; focus returns to the trigger; destroy disposes the overlay without writing the `open` model (NG0953 guard, same shape as `popover.component.ts`).

**S5 — i18n.** New `UiStringKey` entries exist in **both** `es` and `en`: `colorPickerOpen`, `colorPickerHue`, `colorPickerSaturation`, `colorPickerLightness`, `colorPickerAlpha`, `colorPickerValue`, `colorPickerPresets`. No hardcoded user-facing string in the component. (`colorPickerClear` was planned but dropped, see L5.)

**S6 — Delivery surface.** Exported from `public-api.ts`; `color-picker.stories.ts` with `a11y.test: 'error'`; `color-picker.docs.mdx`; an a11y host in `a11y/a11y.spec.ts` (axe, WCAG 2.1 A/AA); a changeset. Coverage floors stay at statements 89 / branches 90 / functions 77 / lines 90 and must not drop.

**Out of scope (recorded, not built):** saturation/value canvas (`<canvas>` or pointer-drag gradient). v1 uses three native range inputs, which are keyboard-operable and jsdom-testable; the canvas is a v2 visual upgrade.

## Tasks

| ID  | Specs  | Route  | Status | Evidence                                                                                                             |
| --- | ------ | ------ | ------ | -------------------------------------------------------------------------------------------------------------------- |
| T1  | S1     | inline | done   | RED: TS2724 `parseColor`, TS2305 `formatColor`/`rgbaToHsla`/`hslaToRgba`. GREEN: color.spec.ts 19/19.                |
| T2  | S2, S3 | inline | done   | RED: TS2307 module missing. GREEN: color-picker.component.spec.ts 17/17 (CVA, trigger, aria, format).                |
| T3  | S4, S5 | inline | done   | Overlay/panel, sliders, text, presets, Escape/outside/focus, NG0953 guard; 7 keys in `es` + `en`; locale spec green. |
| T4  | S6     | inline | done   | `public-api.ts` export, stories (`a11y.test: 'error'`), docs mdx, a11y host (44/44), changeset minor.                |
| T5  | S1-S6  | inline | done   | test 915/7 skipped; coverage 95.65/91.51/92.57/96.89; lint ok; build ok; storybook 267/267.                          |

## Log

**L1 — user request, verbatim:**

> Prosigamos

Context: the previous turn offered `ui-color-picker` first, and asked whether to start it or another backlog item. The answer selects the recommended path.

**L2 — roadmap correction (2026-12-13).** `docs/FUTURE_IMPLEMENTATIONS.md` §3 line 63 claims `utils/color.ts` already provides "HEX/RGB/HSL + alpha + presets". Verified false: the file only exposes `parseHexColor` (6-digit, no alpha), `relativeLuminance`, `contrastWithWhite`, `ensureContrast`. T1 builds the missing conversion layer before the component can exist.

**L3 — design decision (2026-12-13).** v1 panel uses native range inputs (hue/saturation/lightness/alpha) instead of a saturation-value canvas. Reasons: native ranges are keyboard-operable for free and testable in jsdom, which the coverage floors depend on; the canvas adds pointer math that jsdom cannot exercise. Tradeoff: less "designer-grade" visual than a canvas. Revisit as a v2 visual upgrade without changing the CVA.

**L4 — branch isolation (2026-12-13).** `fix/published-defects` is pushed but unmerged (`8c3e456`), so this feature branches from `main` rather than stacking on it. Both branches touch `locale.service.ts`; the conflict is additive (new union members) and resolves by keeping both sets.

**L5 — scope change (2026-12-13).** `colorPickerClear` dropped from S5: the panel has no clear action (a color input always holds a value; `null` is only a CVA input state that resets to `#000000`). No key, no button.

**L6 — Storybook locale (2026-12-13).** Storybook's root injector uses Angular's default `LOCALE_ID` (`en-US`), so `LocaleService` renders panel labels in English there; a `moduleMetadata` provider does not override a `providedIn: 'root'` service. Story play functions assert the English labels it actually renders, and the jsdom locale spec covers the Spanish output.

**L7 — verification (2026-12-13).** `pnpm test` 915 passed / 7 skipped (922); `pnpm test:coverage` statements 95.65 / branches 91.51 / functions 92.57 / lines 96.89 (floors 89/90/77/90); `pnpm lint` clean; `pnpm build` ok with regenerated `styles.css` (utilities present: `w-64`, `gap-1.5`, `border-danger`, `outline-brand-500`, `hover:bg-surface-2`, `max-width: calc(100vw - 2rem)`, `animate-scale-in`); `pnpm test:storybook` 267/267. Pre-existing noise unrelated to this change: `TypeError: ctx.value is not a function` from `input.stories.ts` (`args: { value: undefined }`) and the NG0913 lazy-LCP warning, neither fails a test.
