# AGENTS.md

Angular 22 UI component library (`@emc-dev/ng-ui`) published to npm. Single library at `projects/ng-ui`; there is **no demo app**. Standalone components, `ui-*` selectors, Tailwind CSS v4, Storybook 10, Changesets.

## Commands (pnpm only, Node >= 20, pnpm 11.5.0)

```bash
pnpm install
pnpm build          # runs prebuild (tw:build) -> ng build ng-ui -> postbuild (patch exports)
pnpm build:prod     # tw:build + production ng build
pnpm test           # ng test ng-ui (Vitest via @angular/build:unit-test, jsdom)
pnpm test:coverage  # same suite with the v8 coverage report + thresholds
pnpm lint           # ESLint, only projects/ng-ui/src/**/*.ts
pnpm format         # Prettier write
pnpm format:check
pnpm storybook      # dev server :6006 (runs prestorybook=tw:build)
pnpm build-storybook
pnpm test:storybook # needs Playwright chromium: pnpm exec playwright install chromium
pnpm analyze        # bundle report -> dist/bundle-stats/ng-ui.html
pnpm changeset
```

Run a single unit test:

```bash
pnpm exec ng test ng-ui --include projects/ng-ui/src/lib/button/button.component.spec.ts --watch=false
```

CI order (`.github/workflows/ci.yml`): lint -> format:check -> build -> `git diff --exit-code -- projects/ng-ui/styles.css` -> analyze -> build-storybook -> test:storybook -> test. Match this before opening a PR.

## Critical gotchas

- `projects/ng-ui/styles.css` is **generated** from `projects/ng-ui/src/lib/styles/theme.css` by `pnpm tw:build` and is tracked. If you touch `theme.css`, run `pnpm tw:build` and commit the regenerated `styles.css`; CI fails on any drift. Never hand-edit `styles.css`.
- `styles.css` is built from **library source only** (`@import 'tailwindcss' source(none)` + `@source "../.."` + `@theme static`). Documentation, README files and story prose cannot add or remove classes; do not reintroduce automatic source detection. A utility that must ship without being used in `src/` belongs in the `@source inline(...)` safelist in `theme.css`.
- Tailwind v4 is configured entirely in CSS via `@theme` in `theme.css`. There is no `tailwind.config.js`. Consumers only import the precompiled `styles.css`.
- Every public component/directive/service must be exported from `projects/ng-ui/src/public-api.ts`; anything not there is not part of the package.
- Versioning is Changesets. Add a `pnpm changeset` entry for user-facing changes; never hand-edit versions or `CHANGELOG.md`. Publishing runs through GitHub Actions OIDC on merge of the Version PR.
- Do not edit generated/ignored paths: `dist/`, `storybook-static/`, `coverage/`, `documentation.json`, `.angular/`.

## Testing & coverage thresholds

`angular.json` sets the CI floor at **statements 89 / branches 90 / functions 77 / lines 90**. These numbers are a floor, not a target: raise them when the suite improves, never lower them to turn a run green.

Why `functions` sits at 77: the unit suite runs in jsdom (Vitest via `@angular/build:unit-test`). Handlers and callbacks that only run in a real browser — pointer capture, overlay positioning, `Intl` formatting paths — never execute there, so function coverage is structurally capped. Statements, branches and lines stay near 90 because they do track executed logic.

Rules for new work:

- A new component must not lower the current percentages. Measure with `pnpm test:coverage`.
- Keyboard, focus and overlay behavior belongs in Storybook play functions (`pnpm test:storybook`, real Chromium), not in jsdom specs. jsdom does not run most `keydown` defaults and never lays out elements.
- Never convert a failing spec to `it.skip` to protect a threshold: skipping removes the assertion **and** the coverage it produced. Fix the spec, or move the case to a play function.
- CI order (`.github/workflows/ci.yml`): lint -> format:check -> build -> styles drift check -> analyze -> build-storybook -> test:storybook -> test.

## Component conventions

- `standalone: true`, signal-based `input()` + `computed()` (see `button/button.component.ts`). Form components implement `ControlValueAccessor`; overlay components use `@angular/cdk/overlay` (no manual portals).
- Selector rules are enforced by ESLint: components `ui-kebab-case`, directives `uiCamelCase`. Rules are relaxed only for `*.spec.ts` / `*.stories.ts`.
- Class merging via `cn()` (`clsx` + `tailwind-merge`). Never hardcode hex colors; use theme tokens (`text-fg`, `bg-surface`, `brand-*`, `--color-*`) from `theme.css`.
- Colocate by feature under `projects/ng-ui/src/lib/<feature>/`: `*.component.ts`, `*.component.spec.ts`, `*.stories.ts`, `*.docs.mdx`.
- Specs use a standalone host component with `signal()` state + `TestBed` (see `button.component.spec.ts`).
- New interactive/overlay components should get an a11y host added to `projects/ng-ui/src/lib/a11y/a11y.spec.ts` (axe-core, WCAG 2.1 A/AA). Storybook a11y is set to `test: 'error'`.

## Architecture

- `projects/ng-ui` -> built to `dist/ng-ui` (ng-packagr). `ng-package.json` ships `styles.css`, `theme.css`, `LICENSE`, `README.md`.
- Build pipeline: `prebuild` compiles Tailwind; `postbuild` (`scripts/patch-ng-ui-exports.mjs`) adds `./styles.css` and `./src/lib/styles/theme.css` export map entries to `dist/ng-ui/package.json`.
- Storybook is configured in `.storybook/`; stories glob `projects/ng-ui/src/lib/**/*.stories.ts` and `*.mdx`. `preview.ts` imports the generated `styles.css` and toggles dark mode via the `dark` class.
- Formatting: Prettier `printWidth: 100`, `singleQuote: true`, HTML uses the `angular` parser.
- TS is strict-ish: `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns`, `noFallthroughCasesInSwitch`; `no-explicit-any` is intentionally off.
