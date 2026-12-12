# @emc-dev/ng-ui

Angular 22 UI component library: standalone components, `ui-*` selectors, Tailwind CSS v4 tokens, light/dark themes and axe-core-verified accessibility.

## Installation

```bash
pnpm add @emc-dev/ng-ui
```

Peer dependencies (install any that your app does not already provide):

```bash
pnpm add @angular/animations @angular/cdk @angular/common @angular/core @angular/forms @angular/router @lucide/angular
```

The library never bundles Angular, CDK or Lucide.

## Usage

```ts
import { Component } from '@angular/core';
import { ButtonComponent, FieldComponent, InputComponent } from '@emc-dev/ng-ui';

@Component({
  selector: 'app-root',
  imports: [ButtonComponent, FieldComponent, InputComponent],
  template: `
    <ui-field label="Email">
      <ui-input type="email" />
    </ui-field>
    <ui-button variant="primary">Save</ui-button>
  `,
})
export class AppComponent {}
```

### Styles

Import the pre-compiled stylesheet once in your global stylesheet:

```css
@import '@emc-dev/ng-ui/styles.css';
```

Consumers do **not** need Tailwind installed or configured: `styles.css` ships compiled against the library's own sources. Override theme variables to rebrand:

```css
:root {
  --color-brand-500: #0ea5e9;
  --color-surface: #ffffff;
}
```

### Dark mode

Toggle the `dark` class on the document element, or use `ThemeService`:

```ts
document.documentElement.classList.add('dark');
```

## Components

| Category         | Components                                                                                                                                                                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Actions**      | `ui-button`, `ui-copy-to-clipboard-button`                                                                                                                                                                                                                                              |
| **Form inputs**  | `ui-input`, `ui-textarea`, `ui-select`, `ui-masked-input`, `ui-combobox`, `ui-multiselect`, `ui-taginput`, `ui-datepicker`, `ui-timepicker`, `ui-daterangepicker`, `ui-otp-input`, `ui-password-strength-meter`, `ui-checkbox`, `ui-radio` / `ui-radio-group`, `ui-switch`, `ui-rating` |
| **Form layout**  | `ui-field`, `ui-label`, `ui-field-error`, `ui-form-section`                                                                                                                                                                                                                             |
| **Navigation**   | `ui-breadcrumb`, `ui-sidebar`, `ui-pagination`, `ui-tabs` / `ui-tab`, `ui-stepper`, `ui-tree-view`, `ui-accordion` / `ui-accordion-item`                                                                                                                                                |
| **Overlays**     | `ui-modal`, `ui-confirm-modal`, `ui-drawer`, `ui-popover`, `ui-dropdown` / `ui-menu-item` / `ui-menu-divider`, `ui-tooltip`, `ui-context-menu`                                                                                                                                          |
| **Feedback**     | `ui-toast` / `ToastService`, `ui-spinner`, `ui-skeleton`, `ui-page-loader`, `ui-empty-state`, `ui-badge`, `ui-progress`, `ui-skip-link`                                                                                                                                                 |
| **Data display** | `ui-card` / `ui-card-header` / `ui-card-body`, `ui-stat-card`, `ui-expandable-card`, `ui-table`, `ui-infinite-scroll-table`, `ui-virtual-scroll-list`, `ui-drag-drop-list`, `ui-avatar` / `ui-avatar-group`, `ui-carousel`, `ui-image`, `ui-file-upload`                                |
| **Utilities**    | `ui-screen-reader-only`, `ui-theme-switcher` / `ThemeService`, `LocaleService`, `cn`, focus utilities                                                                                                                                                                                   |
| **Icons**        | `ui-icon`                                                                                                                                                                                                                                                                               |

Everything above is exported from the package root. Component-level API documentation (inputs, outputs, content projection, variants) lives in each Storybook story.

## Accessibility

Components are validated with axe-core against WCAG 2.1 A/AA in both themes. Overlays trap focus, close on `Escape` and restore focus to their trigger. Interactive components are keyboard operable.

## Requirements

Node.js >= 20, Angular ^22.0.0, `@angular/cdk` ^22.0.0, `@angular/forms` ^22.0.0, `@angular/router` ^22.0.0, `@lucide/angular` ^1.28.0.

## Links

- Repository and contribution guide: [github.com/28Emc/ng-ui](https://github.com/28Emc/ng-ui)
- Design system and tokens: `docs/DESIGN.md` in the repository
- Changelog: [`CHANGELOG.md`](./CHANGELOG.md)

## License

MIT
