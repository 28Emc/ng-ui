# ui-navbar / ui-app-shell

Branch: `feature/navbar-app-shell` (from `develop` @ `f1cb1ce`). Delivery: ODD work unit on a Gitflow feature branch.

## Specs

- **S1 — Public API.** Provide `ui-navbar` and `ui-app-shell` standalone components with declarative inputs and projected content.
- **S2 — Navbar.** The navbar provides a top application bar with brand/start, actions/end and responsive mobile navigation content.
- **S3 — App shell.** The app shell composes navbar and sidebar regions with main content and optional footer, without owning application routing.
- **S4 — Responsive behavior.** Desktop sidebar/navbar modes remain usable; narrow layouts expose a mobile navigation trigger and a dismissible overlay/drawer.
- **S5 — Accessibility.** Landmarks, labels and focus behavior are explicit; mobile navigation has a dialog/navigation relationship and Escape/backdrop close where applicable.
- **S6 — Delivery.** Export public components/types, unit/a11y coverage, Storybook stories/docs, changeset and roadmap/ODD updates.
- **S7 — Quality.** Preserve behavior and coverage floors; run test, lint, format, build, coverage, analyze, Storybook build/tests and CSS drift check.

## Tasks

| ID  | Specs | Route  | Status |
| --- | ----- | ------ | ------ |
| T1  | S1-S2 | inline | done   |
| T2  | S3-S4 | inline | done   |
| T3  | S5-S7 | inline | done   |

## Baseline

- Sidebar/drawer focused specs: 38 pass.
- Focused navbar/app-shell/a11y run: 55 tests pass.
- Full suite: 972 passed / 7 skipped.
- Coverage: statements 95.63%, branches 90.92%, functions 92.50%, lines 96.87%.
- Storybook: 281/281 pass.
- Build, bundle analysis and generated stylesheet check completed.

## Out of scope

- Routing policy.
- Authentication/business-shell configuration.
- A mobile bottom navigation.
- Replacing `ui-sidebar` internals.
