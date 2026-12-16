# ui-command-palette

Branch: `feature/command-palette` (from `develop` @ `f853dd6`). Delivery: ODD work unit on a Gitflow feature branch. Runner: `pnpm exec ng test ng-ui --watch=false`.

## Specs

- **S1 — Declarative API.** A standalone `ui-command-palette` receives a `commands` input, exposes a two-way `open` model, and emits the chosen command from `commandSelected`. Consumers render one instance near the application root. Commands have a stable `id`, visible `label`, and optional description, group, search keywords, shortcut, icon, or disabled state.
- **S2 — Search and selection.** Search ranks exact/contiguous matches above fuzzy subsequence matches across the label, description, group, and keywords. Matching is case- and accent-insensitive. Arrow keys move through enabled results, Enter emits the active command, and Escape closes. Home/End remain native caret controls in the search input.
- **S3 — Invocation and focus.** Ctrl+K and Meta+K toggle the palette, except when focus is in an editable control outside the palette. The dialog traps focus, closes on backdrop click, restores the previously focused element on close, and disposes its CDK overlay on destroy.
- **S4 — Accessibility and localization.** The overlay is a labelled modal dialog containing a labelled combobox and listbox; active option state is exposed through `aria-activedescendant`. Visible strings use `LocaleService` keys in Spanish and English. Keyboard help uses `ui-kbd`.
- **S5 — Delivery surface.** Export the component and command type from `public-api.ts`; add focused unit coverage, an axe host, keyboard/search Storybook play coverage, Spanish docs, a minor changeset, and update the component roadmap. Regenerate `projects/ng-ui/styles.css` if the build detects new utilities.
- **S6 — Quality.** Preserve existing behavior and coverage floors. `pnpm test`, `pnpm lint`, `pnpm format:check`, `pnpm build`, `pnpm test:coverage`, and `pnpm test:storybook` must pass.

## Tasks

- [x] **T1** — Implement command types, fuzzy ranking, overlay lifecycle, keyboard behavior, localization, and focused unit tests (S1–S4).
- [x] **T2** — Add public export, accessibility and Storybook coverage, docs, changeset, and roadmap correction (S5).
- [x] **T3** — Run the complete quality suite and verify the generated stylesheet check (S6).

## Log

### L1 — User decision

The user selected a declarative component with a `commands` input and built-in Ctrl/Cmd+K invocation instead of a global service registry.

### L2 — Implementation and verification

The component uses a CDK modal overlay and one `commands` input, with `open` as a model and `commandSelected` as the action output. Search ranks exact/contiguous matches ahead of accent-insensitive fuzzy subsequences over labels, descriptions, groups, and keywords. Editable fields outside the palette retain Ctrl/Cmd+K; Arrow keys navigate enabled results; Escape, backdrop click, selection, and destroy close/dispose the panel and restore focus.

Files: `command-palette.component.ts`, `.component.spec.ts`, `command-palette.utils.ts` + spec, `.stories.ts`, `.docs.mdx`, `public-api.ts`, `locale.service.ts` + spec, `a11y.spec.ts`, `styles.css`, `docs/FUTURE_IMPLEMENTATIONS.md`, and this work unit. Changeset: `quiet-rings-search.md`.

Evidence: focused component and search specs 12/12; a11y specs 46/46; locale specs 8/8; full coverage suite 932 passed / 7 skipped with statements 95.56%, branches 91.15%, functions 92.43%, lines 96.91%; `pnpm lint`, `pnpm format:check`, `pnpm build`, `pnpm analyze`, `pnpm build-storybook`, and `pnpm test:storybook` (269/269) pass. Tailwind regeneration is stable and its generated stylesheet is included.
