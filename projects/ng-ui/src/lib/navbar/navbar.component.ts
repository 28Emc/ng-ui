import { Component, booleanAttribute, input } from '@angular/core';
import { cn } from '../utils/cn';

@Component({
  selector: 'ui-navbar',
  standalone: true,
  template: `
    <header [class]="classes()">
      <div class="flex min-w-0 items-center gap-3">
        <ng-content select="[navbarStart]" />
        @if (title()) {
          <span class="truncate text-sm font-semibold text-fg">{{ title() }}</span>
        }
      </div>
      <ng-content select="[navbarCenter]" />
      <div class="ml-auto flex shrink-0 items-center gap-2">
        <ng-content select="[navbarEnd]" />
      </div>
    </header>
  `,
})
export class NavbarComponent {
  readonly title = input('');
  readonly bordered = input(true, { transform: booleanAttribute });
  readonly sticky = input(false, { transform: booleanAttribute });

  protected classes(): string {
    return cn(
      'flex h-16 items-center gap-4 bg-surface px-4 @sm:px-6',
      this.bordered() && 'border-b border-default',
      this.sticky() && 'sticky top-0 z-30',
    );
  }
}
