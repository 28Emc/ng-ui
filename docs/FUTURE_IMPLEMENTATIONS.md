# Roadmap — component catalog

What the library has today, what is missing, and in what order to build it.

**How to read this document**

- The **code is the source of truth**. Anything here that contradicts `projects/ng-ui/src/public-api.ts` is a bug in this document.
- A component "exists" only if it is exported from `public-api.ts`. Directories without an export are internal.
- Last verified against the code: **2026-12-21**.

## 1. Verified current state

`projects/ng-ui/src/lib` holds **65 directories**. `public-api.ts` contains **99 export statements**.

| Area                  | Shipped                                                                                                                                                                                                     |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Form inputs**       | input, textarea, select, masked-input, combobox, multiselect, taginput, datepicker, timepicker, daterangepicker, otp-input, password-strength-meter, color-picker                                           |
| **Selection**         | checkbox, radio + radio-group, switch, rating, slider + range-slider                                                                                                                                        |
| **Form layout**       | field, label, field-error, form-section, `FieldBase`                                                                                                                                                        |
| **Navigation**        | breadcrumb, sidebar, tabs, stepper, pagination, tree-view, accordion, link, command-palette, segmented-control                                                                                              |
| **Overlays**          | modal, confirm-modal, drawer, bottom-sheet, popover, dropdown (+menu-item, menu-divider), tooltip, context-menu                                                                                             |
| **Feedback**          | toast + ToastService, alert, badge, spinner, skeleton, page-loader, empty-state, progress, skip-link                                                                                                        |
| **Data display**      | card (+header/body), stat-card, expandable-card, table, data-table, descriptions, timeline, infinite-scroll-table, virtual-scroll-list, drag-drop-list, carousel, image, file-upload, avatar + avatar-group |
| **Application shell** | navbar, app-shell                                                                                                                                                                                           |
| **Primitives**        | divider, chip, kbd                                                                                                                                                                                          |
| **Utilities**         | screen-reader-only, copy-to-clipboard-button, theme-switcher + ThemeService, LocaleService, `cn`, focus utilities, `ui-icon`                                                                                |

### Corrections to the previous roadmap

The previous version of this file (2026-08-10) was wrong on four points. Recorded here so the mistake is not repeated:

| Previous claim                                                          | Reality                                                        |
| ----------------------------------------------------------------------- | -------------------------------------------------------------- |
| Sparkline "implemented"                                                 | Never existed. Deferred by decision (see §3).                  |
| File Upload listed as "next step"                                       | Shipped: `file-upload/`.                                       |
| Image, Carousel, Tree View, OTP Input, Context Menu listed as "missing" | All five are shipped and exported.                             |
| Slider marked "pendiente"                                               | False since 1.4.0 — `ui-slider` and `ui-range-slider` shipped. |

## 2. What is genuinely missing

No component from the prioritized roadmap remains missing; it is fully implemented in the catalog below.

## 3. Component map

Ordered by return on effort, not by ambition. Tier 1 items are small and unblock composition; Tier 3 items are large and need a settled base.

### Tier 1 — Base holes that break composition today

Status: **shipped in 1.4.0**. The table stays as the rationale that justified the work.

| #   | Component                       | Why the catalog needs it                                                                                                                                                         | Reuses                                             | Size |
| --- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---- |
| 1   | `ui-slider` + `ui-range-slider` | There is **no** numeric range control in the library. Blocks price filters, volume, zoom, any settings surface.                                                                  | `FieldBase` (CVA), tokens, `utils/focus`           | M    |
| 2   | `ui-alert`                      | Persistent in-page feedback (info/success/warning/danger, dismissible). Today only `ui-toast` (transient) and `ui-empty-state` exist, so a page-level error has nowhere to live. | `ui-badge` color pairs, `ui-icon`, `LocaleService` | S    |
| 3   | `ui-divider`                    | The separator is duplicated: `menu-divider` and `context-menu` each hand-roll `h-px bg-border-default`. Extract the primitive (horizontal/vertical, optional label).             | tokens                                             | XS   |
| 4   | `ui-chip`                       | `taginput` and `multiselect` **each reimplement** a chip. A presentational chip (removable, icon, selectable) removes the duplication and serves active filters.                 | `cn()`, `ui-badge`                                 | S    |
| 5   | `ui-kbd`                        | Documents shortcuts inline. Prerequisite for the command palette and for the shortcut surface of every overlay.                                                                  | tokens                                             | XS   |
| 6   | `ui-link`                       | Links are currently simulated with `ui-button`: wrong `<a>` semantics, no `routerLink`, poor SEO and screen-reader behavior.                                                     | `cn()`                                             | S    |

### Tier 2 — New product capability

| #   | Component                 | Why                                                                                                        | Reuses                             | Size |
| --- | ------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------- | ---- |
| 7   | `ui-color-picker`         | **Shipped in 1.5.0.** HEX/RGB/HSL + alpha + presets, backed by `utils/color`.                              | `utils/color`, CVA, CDK overlay    | M    |
| 8   | `ui-sparkline`            | **Deferred by decision.** Not built for now; revisit later.                                                | —                                  | —    |
| 9   | `ui-command-palette` (⌘K) | Implemented on `feature/command-palette` in this change: fuzzy search over actions, keyboard-first.        | CDK overlay, `ui-kbd`, `ui-chip`   | L    |
| 10  | `ui-segmented-control`    | **Implemented on `feature/segmented-control`.** Declarative exclusive selection for compact option groups. | `radio` / form-control patterns    | S    |
| 11  | `ui-timeline`             | **Implemented on `feature/timeline`.** Declarative vertical/horizontal activity histories.                 | `ui-badge`, `ui-avatar`, `ui-icon` | S/M  |
| 12  | `ui-descriptions`         | **Implemented on `feature/descriptions`.** Declarative semantic key/value record details.                  | tokens, `ui-card`                  | S    |

### Tier 3 — Composition and maturity

| #   | Component                    | Why                                                                                                                                                                    | Size                                                             |
| --- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 13  | `ui-data-table`              | **Implemented on `feature/data-table`.** Sorting, filtering, selection, sticky header, integrated pagination and loading/empty states compose the existing primitives. | L (composes `table` + `pagination` + `empty-state` + `skeleton`) |
| 14  | `ui-navbar` / `ui-app-shell` | **Implemented on `feature/navbar-app-shell`.** Separate top bar and projected application layout primitives.                                                           | M                                                                |
| 15  | `ui-bottom-sheet`            | **Implemented on `feature/bottom-sheet`.** Mobile variant of `ui-drawer` with bottom overlay behavior.                                                                 | S                                                                |

### Recommended execution order

The original roadmap is complete. Future work should be selected from the open backlog below rather than by adding catalog components automatically.

1. Backlog and documentation sync (this work).
2. i18n hardcoded-string audit and `UiStringKey` completeness.
3. Keyboard/focus and Storybook accessibility coverage.
4. API robustness and accessibility/contrast follow-ups.

Each component is one ODD work unit: `<name>.component.ts`, `.component.spec.ts`, `.stories.ts`, `.docs.mdx`, export in `public-api.ts`, an a11y host in `a11y/a11y.spec.ts` when interactive, and a changeset. Slices stay around 400 authored lines, and a slice whose risk line names a high-risk item gets its own commit.

## 4. Open backlog (salvaged, verified)

Carried over from the deleted `NG_UI_IMPROVEMENT_PLAN.md`, keeping only items that are still open. Each line was re-checked against the code on 2026-12-12.

### Accessibility

- [ ] Audit alpha-degraded muted text (`text-muted/60`, `text-muted/70`) that drops `--color-muted` below AA.
- [ ] Storybook page `Accessibility`: ARIA pattern per component, contrast decisions, keyboard support.

### i18n

- [ ] Complete an audited inventory of components that consume `LocaleService` and components that still contain user-facing hardcoded text. This is broader than the previously recorded 7-component count.
- [x] Locale string completeness is covered for `es` and `en` by `locale.service.spec.ts`.
- [x] Carousel defaults and sidebar collapse/expand labels use localized strings.

### Deterministic IDs

- [x] `uid()` exists in `utils/uid.ts` and is used across overlay, accordion, expandable-card, form-section, radio-group, tab and toast paths.
- [ ] Verify remaining generated-ID call sites and remove any search for `Math.random().toString(36)` in source; no such call is currently present.

### API robustness

- [ ] Guard signal inputs whose default array/object breaks on explicit `undefined`. Known case: `FileUpload.accept` calling `accept().join(',')`. Apply `?? []` or a `transform`.

### Testing and CI

- [ ] Extend keyboard/focus play coverage to the pickers, `tree-view`, `carousel` and `drawer` (jsdom cannot exercise these paths).
- [ ] Revisit `chromatic --exit-zero-on-changes`: snapshots should be accepted explicitly.
- [ ] Contribution guide: how to write a story with `a11y.test: 'error'` and why `expect` in play functions is one-shot (use `waitFor`).

## 5. Decisions log

| Date       | Decision                                                                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-08-10 | One package per framework (`@emc-dev/emc-ui` Lit, `@emc-dev/ng-ui` Angular). Sub-packages deferred until bundle analysis shows a consumer-visible gain. |
| 2026-08-10 | Bundle analysis is the only evidence that justifies an entry-point split.                                                                               |
| 2026-12-12 | Sparkline deferred indefinitely; the rest of the map proceeds.                                                                                          |
| 2026-12-12 | `docs/AGENT_PROMPT.md` deleted: it described a workspace layout that never existed.                                                                     |
