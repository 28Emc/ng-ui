import { Component, booleanAttribute, input } from '@angular/core';
import { cn } from '../utils/cn';

@Component({
  selector: 'ui-app-shell',
  standalone: true,
  template: `
    <div [class]="rootClasses()">
      <div class="col-span-full">
        <ng-content select="[appNavbar]" />
      </div>
      @if (sidebar()) {
        <aside
          [attr.aria-label]="sidebarLabel()"
          class="hidden min-h-0 border-r border-default bg-surface @lg:block"
        >
          <ng-content select="[appSidebar]" />
        </aside>
      } @else {
        <ng-content select="[appSidebar]" />
      }
      <main [class]="mainClasses()">
        <ng-content />
      </main>
    </div>
  `,
})
export class AppShellComponent {
  readonly sidebar = input(true, { transform: booleanAttribute });
  readonly sidebarLabel = input('Navegación principal');
  readonly fluid = input(false, { transform: booleanAttribute });

  protected rootClasses(): string {
    return cn(
      'grid min-h-dvh grid-cols-1 bg-surface',
      this.sidebar() && '@lg:grid-cols-[16rem_minmax(0,1fr)]',
    );
  }

  protected mainClasses(): string {
    return cn('min-w-0', this.fluid() ? 'p-0' : 'p-4 @sm:p-6');
  }
}
