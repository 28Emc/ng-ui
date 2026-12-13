# Roadmap — component catalog

What the library has today, what is missing, and in what order to build it.

**How to read this document**

- The **code is the source of truth**. Anything here that contradicts `projects/ng-ui/src/public-api.ts` is a bug in this document.
- A component "exists" only if it is exported from `public-api.ts`. Directories without an export are internal.
- Last verified against the code: **2026-12-13**.

## 1. Verified current state

`projects/ng-ui/src/lib` holds **56 directories**: 52 component/feature directories plus `a11y/`, `locale/`, `styles/` and `utils/`. `public-api.ts` exposes **88 export statements**, covering roughly 77 components, directives and services.

| Area             | Shipped                                                                                                                                                                 |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Form inputs**  | input, textarea, select, masked-input, combobox, multiselect, taginput, datepicker, timepicker, daterangepicker, otp-input, password-strength-meter                     |
| **Selection**    | checkbox, radio + radio-group, switch, rating, slider + range-slider                                                                                                    |
| **Form layout**  | field, label, field-error, form-section, `FieldBase`                                                                                                                    |
| **Navigation**   | breadcrumb, sidebar, tabs, stepper, pagination, tree-view, accordion, link                                                                                              |
| **Overlays**     | modal, confirm-modal, drawer, popover, dropdown (+menu-item, menu-divider), tooltip, context-menu                                                                       |
| **Feedback**     | toast + ToastService, alert, badge, spinner, skeleton, page-loader, empty-state, progress, skip-link                                                                    |
| **Data display** | card (+header/body), stat-card, expandable-card, table, infinite-scroll-table, virtual-scroll-list, drag-drop-list, carousel, image, file-upload, avatar + avatar-group |
| **Primitives**   | divider, chip, kbd                                                                                                                                                      |
| **Utilities**    | screen-reader-only, copy-to-clipboard-button, theme-switcher + ThemeService, LocaleService, `cn`, focus utilities, `ui-icon`                                            |

### Corrections to the previous roadmap

The previous version of this file (2026-08-10) was wrong on four points. Recorded here so the mistake is not repeated:

| Previous claim                                                          | Reality                                                        |
| ----------------------------------------------------------------------- | -------------------------------------------------------------- |
| Sparkline "implemented"                                                 | Never existed. Deferred by decision (see §3).                  |
| File Upload listed as "next step"                                       | Shipped: `file-upload/`.                                       |
| Image, Carousel, Tree View, OTP Input, Context Menu listed as "missing" | All five are shipped and exported.                             |
| Slider marked "pendiente"                                               | False since 1.4.0 — `ui-slider` and `ui-range-slider` shipped. |

## 2. What is genuinely missing

`ui-color-picker`, `ui-command-palette`, `ui-segmented-control`, `ui-timeline`, `ui-descriptions`, `ui-data-table`, `ui-navbar`, `ui-bottom-sheet`.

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

| #   | Component                 | Why                                                                                                                                        | Reuses                                          | Size |
| --- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- | ---- |
| 7   | `ui-color-picker`         | `utils/color.ts` already exists (with a spec) and is used only by `avatar`. The infrastructure is paid for; HEX/RGB/HSL + alpha + presets. | `utils/color`, CVA, CDK overlay                 | M    |
| 8   | `ui-sparkline`            | **Deferred by decision.** Not built for now; revisit later.                                                                                | —                                               | —    |
| 9   | `ui-command-palette` (⌘K) | The most visible differentiator: fuzzy search over actions, keyboard-first.                                                                | CDK overlay, `utils/focus`, `ui-kbd`, `ui-chip` | L    |
| 10  | `ui-segmented-control`    | Visible exclusive selection. Today consumers are forced into `ui-radio` or `ui-tabs` out of context.                                       | `radio-group` patterns                          | S    |
| 11  | `ui-timeline`             | Activity, history, audit trails. Nothing in the catalog renders a recursive annotated list except `tree-view`.                             | `ui-badge`, `ui-avatar`, `ui-icon`              | S/M  |
| 12  | `ui-descriptions`         | Key/value detail panel. Today it is built with `ui-table` (wrong semantics) or loose `div`s.                                               | tokens, `ui-card`                               | S    |

### Tier 3 — Composition and maturity

| #   | Component                    | Why                                                                                                                                                                     | Size                                                             |
| --- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 13  | `ui-data-table`              | The jump from "styled table" to real data grid: sorting, filtering, selection, sticky header, integrated pagination. The single most requested capability by consumers. | L (composes `table` + `pagination` + `empty-state` + `skeleton`) |
| 14  | `ui-navbar` / `ui-app-shell` | `ui-sidebar` exists but there is no top bar and no page shell, so every consumer hand-builds the frame.                                                                 | M                                                                |
| 15  | `ui-bottom-sheet`            | Mobile variant of `ui-drawer`.                                                                                                                                          | S                                                                |

### Recommended execution order

1. **Tier 1 complete (1-6)** — smallest, highest leverage: they unblock composition and remove existing duplication.
2. **`ui-color-picker`** — `utils/color` and `avatar` already prove the base.
3. **`ui-command-palette`** — the flagship addition.
4. **`ui-data-table`** — most expensive and most valuable; build it once the primitives are solid.

Each component is one ODD work unit: `<name>.component.ts`, `.component.spec.ts`, `.stories.ts`, `.docs.mdx`, export in `public-api.ts`, an a11y host in `a11y/a11y.spec.ts` when interactive, and a changeset. Slices stay around 400 authored lines, and a slice whose risk line names a high-risk item gets its own commit.

## 4. Open backlog (salvaged, verified)

Carried over from the deleted `NG_UI_IMPROVEMENT_PLAN.md`, keeping only items that are still open. Each line was re-checked against the code on 2026-12-12.

### Accessibility

- [ ] Audit alpha-degraded muted text (`text-muted/60`, `text-muted/70`) that drops `--color-muted` below AA.
- [ ] Storybook page `Accessibility`: ARIA pattern per component, contrast decisions, keyboard support.

### i18n

- [ ] Only **6** components consume `LocaleService` (`datepicker`, `daterangepicker`, `drawer`, `modal`, `toast`, `skip-link`). Hardcoded strings remain in `timepicker`, `combobox`, `pagination`, `table`, `drag-drop-list`, `carousel`, `multiselect`, `taginput`, `sidebar`, `breadcrumb`.
- [ ] Test `UiStringKey` completeness for `es` and `en`.

### Deterministic IDs

- [ ] Add a `uid()` utility (counter + prefix) and replace the **8** `Math.random().toString(36)` calls in `accordion-item`, `expandable-card` (×2), `file-upload`, `form-section`, `radio-group`, `tab`, `toast.service`. `combobox` already uses a counter — unify on it.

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
