---
'@emc-dev/ng-ui': patch
---

Fix two latent defects surfaced by the browser test run. `ui-popover` no longer emits `openChange` from its destroy hook, which warned with `NG0953` because the model's `OutputRef` was already destroyed; the overlay is now torn down silently. `UiContextMenuItem.icon` accepts a `UI_ICON_MAP` name or any `@lucide/angular` component, so passing an icon class no longer falls back to `LucideAlertCircle`.
