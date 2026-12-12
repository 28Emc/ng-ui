# Design system — @emc-dev/ng-ui

How the library looks, what tokens exist, and the rules that keep new components consistent with the rest.

> **Single source of truth for values:** [`projects/ng-ui/src/lib/styles/theme.css`](../projects/ng-ui/src/lib/styles/theme.css).
> This document names and explains the tokens; it never copies their values. Duplicated values rot, token names do not.

## 1. Philosophy

- **Tokens first, no raw values.** A component that hardcodes a hex color, a `px` radius or an arbitrary duration is a defect, not a style choice. Use the token utilities (`text-fg`, `bg-surface`, `border-default`, `rounded-xl`, `shadow-pop`).
- **Two layers.** Primitive values (`--brand-500`, `--success`) feed semantic aliases (`--color-brand-500`, `--color-success`). Components consume the **semantic** layer and the Tailwind utilities generated from it.
- **Every state is designed.** Default, hover, focus-visible, active, disabled, invalid, loading and empty are part of the component contract. A component shipped without them is half a component.
- **Light and dark are equals.** No component may be designed in one mode and patched in the other. Every new token needs both values.
- **Accessibility is the floor.** WCAG 2.1 AA is enforced by axe-core in the test suite, not reviewed by eye.

## 2. Token families

Values live in `theme.css` under `@theme`. The families below are the stable, public surface:

| Family             | Tokens                                                                                                                                    | Use for                                                                                                                                    |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Brand scale**    | `--color-brand-50` … `--color-brand-900`                                                                                                  | Primary actions, active states, focus rings, links                                                                                         |
| **Semantic color** | `--color-success`, `--color-warning`, `--color-danger`, `--color-info` (+ `-strong` variants)                                             | Status meaning. `-strong` is the AA-safe text/solid variant                                                                                |
| **Neutrals**       | `--color-fg`, `--color-muted`, `--color-muted-strong`, `--color-surface`, `--color-surface-2`, `--color-app`, `--color-default` (borders) | Text hierarchy, surfaces, borders                                                                                                          |
| **Accents**        | `--color-accent-blue`, `--color-accent-gold`, `--color-accent-coral`, `--color-accent-purple`                                             | Categorical highlights (charts, avatars, tags) — never for status                                                                          |
| **Typography**     | `--font-sans`, `--text-display-lg/md/sm`, `--text-heading-lg/md/sm`, `--text-body-lg`, `--text-body`, `--text-caption`, `--text-code`     | Every text size in the library. Line-heights and letter-spacing travel with the token                                                      |
| **Radius**         | `--radius-xl` (default), `--radius-2xl` (large containers)                                                                                | `rounded-xl` everywhere, `rounded-2xl` only for large container surfaces (cards, modals, carousel, empty state, file upload, form section) |
| **Elevation**      | `--shadow-soft`, `--shadow-card`, `--shadow-pop`                                                                                          | `pop` is reserved for floating layers (overlay, dropdown, popover)                                                                         |
| **Motion**         | `--duration-fast`, `--duration-normal`, `--duration-slow`, `--ease-standard`, `--ease-emphasized`, `--ease-out-expo`                      | All transitions. No ad-hoc `transition: all 200ms`                                                                                         |
| **Animation**      | `--animate-fade-in`, `--animate-scale-in`, `--animate-slide-in-right`, `--animate-slide-up`, `--animate-pop`, `--animate-indeterminate`   | Entrance and indeterminate progress                                                                                                        |
| **Containers**     | `--container-narrow`, `--container-wide`                                                                                                  | Page and section widths                                                                                                                    |

## 3. Naming rules

- **Selector:** components `ui-kebab-case` (`ui-date-picker`), directives `uiCamelCase` (`uiTooltip`). Enforced by ESLint; relaxed only in `*.spec.ts` and `*.stories.ts`.
- **Inputs:** one word when unambiguous (`size`, `variant`, `disabled`); `ui-` prefix is never repeated inside an input name.
- **Variants:** `primary | secondary | ghost | danger | outline | subtle` for actions; `success | warning | danger | info | neutral` for status. Do not invent a third vocabulary per component.
- **Sizes:** `sm | md | lg`, and `icon | icon-sm` for icon-only controls. `md` is always the default.
- **Density:** `data-density="compact" | "spacious"` on `ui-button` and `ui-input`; no attribute (or any other value) means the comfortable default.

## 4. Layout and responsiveness

- Components never set their own outer margins. Spacing belongs to the consumer (`gap-*`, `space-y-*`) or to layout components (`ui-form-section`, `ui-card`, `ui-sidebar`).
- Responsive behavior uses **container queries**, not viewport breakpoints, on components that live inside changing containers: `ui-card` and `ui-table` today. A table inside a narrow panel must adapt to the panel, not to the window.
- Overlay surfaces (modal, drawer, dropdown, popover) use `@angular/cdk/overlay` with `--shadow-pop` and one entrance animation. No manual portals, no `position: fixed` hand-rolling.

## 5. Accessibility rules

Non-negotiable for new work, verified by `projects/ng-ui/src/lib/a11y/a11y.spec.ts` (axe-core, WCAG 2.1 A/AA). Legacy violations that still exist are listed in [`FUTURE_IMPLEMENTATIONS.md`](./FUTURE_IMPLEMENTATIONS.md) §4, not hidden here:

1. Every interactive element is reachable and operable by keyboard, with a visible `focus-visible` ring.
2. Every icon-only control has an accessible name via `aria-label` or `ui-screen-reader-only` — never via `title`.
3. Decorative Lucide icons carry `aria-hidden="true"`.
4. IDs referenced by `aria-labelledby` / `aria-describedby` are generated deterministically, never `Math.random()`.
5. Overlays trap focus, close on `Escape`, and restore focus to the trigger.
6. Dynamic announcements (toast, async result, field error) live in an `aria-live` region.
7. Contrast: body text ≥ 4.5:1, large text ≥ 3:1, UI borders ≥ 3:1, in **both** themes. Use the `-strong` variants when a base token fails.
8. Every user-visible string goes through `LocaleService` (`UiStringKey`), never hardcoded in a template.

## 6. Component catalog

Verified against `projects/ng-ui/src/public-api.ts`. A component not exported there is not part of the package.

| Category         | Components                                                                                                                                                                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Actions**      | `ui-button`, `ui-copy-to-clipboard-button`                                                                                                                                                                                                                                              |
| **Form inputs**  | `ui-input`, `ui-textarea`, `ui-select`, `ui-masked-input`, `ui-combobox`, `ui-multiselect`, `ui-taginput`, `ui-datepicker`, `ui-timepicker`, `ui-daterangepicker`, `ui-otp-input`, `ui-password-strength-meter`, `ui-checkbox`, `ui-radio` / `ui-radio-group`, `ui-switch`, `ui-rating` |
| **Form layout**  | `ui-field`, `ui-label`, `ui-field-error`, `ui-form-section`, `FieldBase`                                                                                                                                                                                                                |
| **Navigation**   | `ui-breadcrumb`, `ui-sidebar`, `ui-pagination`, `ui-tabs` / `ui-tab`, `ui-stepper`, `ui-tree-view`, `ui-accordion` / `ui-accordion-item`                                                                                                                                                |
| **Overlays**     | `ui-modal`, `ui-confirm-modal`, `ui-drawer`, `ui-popover`, `ui-dropdown` / `ui-menu-item` / `ui-menu-divider`, `ui-tooltip`, `ui-context-menu`                                                                                                                                          |
| **Feedback**     | `ui-toast` / `ToastService`, `ui-spinner`, `ui-skeleton`, `ui-page-loader`, `ui-empty-state`, `ui-badge`, `ui-progress`, `ui-skip-link`                                                                                                                                                 |
| **Data display** | `ui-card` / `ui-card-header` / `ui-card-body`, `ui-stat-card`, `ui-expandable-card`, `ui-table`, `ui-infinite-scroll-table`, `ui-virtual-scroll-list`, `ui-drag-drop-list`, `ui-avatar` / `ui-avatar-group`, `ui-carousel`, `ui-image`, `ui-file-upload`                                |
| **Utilities**    | `ui-screen-reader-only`, `ui-theme-switcher` / `ThemeService`, `LocaleService`, `cn`, focus utilities                                                                                                                                                                                   |
| **Icons**        | `ui-icon`                                                                                                                                                                                                                                                                               |

## 7. Composition patterns

- **Field stack:** `ui-field` > `ui-label` + control + `ui-field-error`. Never build a label/error pair by hand.
- **Form page:** `ui-form-section` per group, controls inside, one submit action at the end.
- **List with states:** `ui-empty-state` for empty, `ui-skeleton` for loading, `ui-infinite-scroll-table` or `ui-virtual-scroll-list` for volume.
- **Destructive action:** `ui-confirm-modal`, never a bare `ui-modal` with hand-written buttons.
- **Feedback loop:** `ui-toast` for transient confirmation, `ui-badge` for persistent status. Do not use a toast for an error the user must act on — that belongs in the form (`ui-field-error`) or an inline `ui-empty-state`.

## 8. Rules for a new component

1. `projects/ng-ui/src/lib/<feature>/` with `<name>.component.ts`, `<name>.component.spec.ts`, `<name>.stories.ts`, `<name>.docs.mdx`.
2. `standalone: true`, signal `input()` / `output()` / `computed()`. Form controls implement `ControlValueAccessor` through `FieldBase`.
3. Classes merged with `cn()`. Zero raw colors, zero arbitrary values, zero `!important`.
4. Export from `public-api.ts` — otherwise it does not exist.
5. Add an a11y host to `a11y/a11y.spec.ts` if it is interactive or an overlay.
6. Strings through `LocaleService`; IDs deterministic.
7. Do not lower the coverage floor in `angular.json` to accommodate the new component.
