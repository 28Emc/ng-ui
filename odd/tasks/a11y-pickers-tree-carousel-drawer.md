# Accessibility audit: pickers, tree, carousel and drawer

Branch: `chore/a11y-pickers-tree-carousel-drawer` (from `develop` @ `e6e8cc2`). Read-only audit followed by focused fixes.

## Specs

- **S1 — Scope.** Cover date/time/color pickers, `ui-tree-view`, `ui-carousel` and `ui-drawer`.
- **S2 — Contrast.** Audit text/background combinations and alpha-degraded muted text for WCAG 2.1 AA contrast.
- **S3 — Keyboard/focus.** Verify Tab, Enter/Space, Escape and arrows where applicable; verify focus entry, trapping and restoration.
- **S4 — Evidence.** Unit/a11y/Storybook results and exact files/lines for findings.
- **S5 — Fixes.** Only scoped, verified issues; document any browser-only behavior that cannot be proven in jsdom.

## Tasks

| ID  | Specs | Status |
| --- | ----- | ------ |
| T1  | S1-S2 | done   |
| T2  | S3-S4 | done   |
| T3  | S5    | done   |

## Findings

- Scoped source contained only two `text-muted/60` uses, both in date/range pickers for out-of-month cells; they were changed to full `text-muted`.
- Focused unit/a11y baseline: 182 tests passed.
- Picker/range focused regression run: 123 tests passed.
- Storybook: 282/282 passed.
- No Storybook `play` coverage was found for datepicker, timepicker or drawer stories; carousel and tree-view have limited interaction coverage, and color picker has play coverage.
- Remaining keyboard/focus gaps should be addressed through new play functions rather than jsdom-only assertions, especially overlay open/close/focus restoration.
