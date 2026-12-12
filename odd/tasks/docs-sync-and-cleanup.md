# Docs sync + workspace cleanup

Objective: leave the workspace clean (no dead files, no junk tracked in git) and every document in sync with the real code before starting new component work.
Branch: `main` · Delivery: work-unit commits · Runner: `pnpm exec ng test ng-ui`

## Specs

- **S1** — Documentation must be updated and synced so work starts clean: every doc statement must match the code in `projects/ng-ui/src`. Verbatim request: "hay que actualizar y sincronizar toda documentación, para iniciar en limpio".
- **S2** — Detect workspace-wide files/directories that are unused or should not be in git. Verbatim request: "quiero detectar en todo el workspace si existen archivos o directorios que NO SE USAN, o que no deberían ir al git, para hacer limpieza de archivos o directorios innecesarios y/o temporales".
- **S3** — Delete everything unused. Verbatim instruction: "Borrar todo lo que no se use."
- **S4** — Map the new components to enrich the catalog, excluding element number 8 (Sparkline). Verbatim request: "El elemento nro. 8 no se realizará de momento. El resto si hay que mapearlo."
- **S5** — The existing component catalog must not regress: `public-api.ts` exports and the README catalog stay accurate.
- **S6** — The published stylesheet must not lose utility classes or CSS variables because documentation changed. Generated CSS depends on library source only.

## Tasks

- [x] **T1** — Delete dead files; extend `.gitignore` and `.prettierignore`. (S2, S3) — Route: inline. Deleted `debug.log`, `.atl/.skill-registry.cache.json`, `NG_UI_IMPROVEMENT_PLAN.md`, `docs/AGENT_PROMPT.md`, `odd/tasks/coverage-95.md`, and the two malformed changesets. `.gitignore` now covers `*.log`, `/test-results`, `/playwright-report`, `/blob-report`, `__screenshots__/`; `.prettierignore` covers `coverage`, `test-results`, `playwright-report`, `.atl` and no longer skips `docs`.
- [x] **T2** — Rewrite the coverage/testing section of `AGENTS.md` with measured facts. (S1) — Route: inline. Removed the typos, the stale "ArrowDown is a jsdom limitation" claim, and the Playwright instruction that never worked in this project.
- [x] **T3** — Rewrite `docs/DESIGN.md` as a real design-system doc pointing at `theme.css` as the token source of truth. (S1) — Route: inline. Token families verified against `theme.css`; catalog verified against `public-api.ts`.
- [x] **T4** — Rewrite `docs/FUTURE_IMPLEMENTATIONS.md`: verified current state + 14-component map (no Sparkline) + salvaged open backlog. (S1, S4) — Route: inline. Includes a "corrections to the previous roadmap" table so the old false claims are not repeatable.
- [x] **T5** — Expand `projects/ng-ui/README.md` (the README published to npm) with the catalog. (S1, S5) — Route: inline.
- [x] **T6** — Fix docs references in root `README.md`. (S1) — Route: inline. Also fixed `public-api.ts` header comment that pointed at the deleted `AGENT_PROMPT.md`.
- [x] **T7** — Verify: lint, format:check, unit tests, build. (S1-S5) — Route: inline. `pnpm lint` pass, `pnpm format:check` pass, `pnpm build` pass (styles.css stable across two builds), `pnpm test:coverage` exit 0.
- [x] **T8** — Decouple `styles.css` from documentation text while preserving the shipped surface. (S6) — Route: inline. `theme.css` now uses `source(none)` + `@source "../.."` + `@theme static`, plus an `@source inline()` safelist for utilities that only ever shipped because prose mentioned them.

## Log

### L1

"El elemento nro. 8 no se realizará de momento. El resto si hay que mapearlo. Pero antes, hay que actualizar y sincronizar toda documentación, para iniciar en limpio. Además, quiero detectar en todo el workspace si existen archivos o directorios que NO SE USAN, o que no deberían ir al git, para hacer limpieza de archivos o directorios innecesarios y/o temporales."

### L2

"Borrar todo lo que no se use. Y proseguir con el resto."

### L3

Audit findings before any edit: 322 tracked files, zero untracked. Junk inside git: `debug.log`, `.atl/.skill-registry.cache.json`, `NG_UI_IMPROVEMENT_PLAN.md` (mojibake), plus two changesets with an invented schema (`msipkgs`/`title`/`theme`/`releaseNotes`) that made `pnpm changeset status` report "NO packages to be bumped". No orphan source files: `breadcrumb-item.component.ts` is consumed by `breadcrumb.component.ts`; `utils/color.ts` by `avatar`. Real catalog: 47 feature folders, 87 exports in `public-api.ts`.

### L4

Doc contradictions found and fixed: `FUTURE_IMPLEMENTATIONS.md` claimed Sparkline existed (never did) and listed File Upload, Image, Carousel, Tree View, OTP Input and Context Menu as missing (all six shipped); `DESIGN.md` documented 8 of ~70 components and was titled after another product; `AGENT_PROMPT.md` described `projects/ui` and `projects/demo`, which never existed; `AGENTS.md` claimed ArrowDown keyboard testing failed in jsdom (the radio spec passes 15/15).

### L5

Unexpected coupling discovered while rebuilding styles.css: deleting prose changed the published CSS. Tailwind's automatic source detection was scanning `docs/` and the package README, so documentation text was emitting utilities and theme variables. Measured against the committed artifact: 11 classes (`glass`, `text-brand-gradient`, `bg-app`, `font-bold`, `p-5`, `text-3xl`, `text-black`, `bg-slate-900`, `backdrop-filter`, `group`, `group-hover:opacity-100`) and 12 variables (`--color-danger`, `--color-success`, `--color-warning`, `--color-info`, `--color-brand-900`, `--animate-fade-in`, `--animate-pop`, `--container-narrow`, `--container-wide`, `--duration-fast`, `--duration-normal`, `--ease-standard`) existed only because of documentation.

### L6

Fix for L5: `@import 'tailwindcss' source(none)` + `@source "../.."` (library source only) + `@theme static` on both theme blocks, so every declared token is always emitted. The previously shipped docs-only utilities are preserved through `@source inline(...)` inside `theme.css`, with a comment explaining why. Verified against the pre-change artifact: 0 classes lost, 0 variables lost. Additive result: 4 classes (`bg-brand-100`, `bg-brand-200`, `bg-brand-900`, `text-brand-800`) and 30 variables from `@theme static`; file size 55,997 -> 56,739 bytes. `styles.css` is byte-identical across two consecutive `pnpm build` runs.

### L7

Verification evidence: `pnpm lint` -> "All files pass linting"; `pnpm format:check` -> "All matched files use Prettier code style"; `pnpm build` -> exit 0 and stable hash; `pnpm test:coverage` -> exit 0, statements 95.83% (floor 89), branches 91.35% (90), functions 92.54% (77), lines 97.07% (90).

### L8

Risk lines: T1 (deletions + ignore rules) — none. T2-T6 (documentation and comments) — none. T8 (`theme.css` generation) — item 3 (published `styles.css` is a contract consumers import); mitigated by the measured zero-loss comparison and the safelist. Publishing `1.3.9` remains a separate, explicitly deferred decision: valid changesets still need to be written by hand before a release.
