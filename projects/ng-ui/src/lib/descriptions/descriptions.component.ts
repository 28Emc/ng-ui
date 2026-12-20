import { Component, booleanAttribute, input } from '@angular/core';
import { cn } from '../utils/cn';

export interface DescriptionItem {
  label: string;
  value?: string | number | boolean | null;
  description?: string;
  span?: 1 | 2;
  render?: (item: DescriptionItem) => string | number;
}

export type DescriptionsColumns = 1 | 2 | 3 | 4;

@Component({
  selector: 'ui-descriptions',
  standalone: true,
  template: `
    <section [class]="rootClasses()" [attr.aria-label]="ariaLabel() || title() || null">
      @if (title() || subtitle()) {
        <header [class]="bordered() ? 'border-b border-default px-5 py-4' : 'mb-5'">
          @if (title()) {
            <h2 class="text-base font-semibold text-fg">{{ title() }}</h2>
          }
          @if (subtitle()) {
            <p class="mt-1 text-sm text-muted">{{ subtitle() }}</p>
          }
        </header>
      }

      <dl [class]="listClasses()">
        @for (item of items(); track item.label) {
          <div [class]="entryClasses(item)">
            <dt class="text-sm font-medium text-muted">{{ item.label }}</dt>
            <dd class="mt-1 text-sm text-fg">
              @if (item.render) {
                {{ item.render(item) }}
              } @else {
                {{ displayValue(item.value) }}
              }
              @if (item.description) {
                <span class="mt-1 block text-xs text-muted">{{ item.description }}</span>
              }
            </dd>
          </div>
        }
      </dl>
    </section>
  `,
})
export class DescriptionsComponent {
  readonly items = input<DescriptionItem[]>([]);
  readonly title = input('');
  readonly subtitle = input('');
  readonly ariaLabel = input('');
  readonly columns = input<DescriptionsColumns>(2);
  readonly bordered = input(true, { transform: booleanAttribute });

  protected rootClasses(): string {
    return cn(
      'overflow-hidden rounded-xl bg-surface text-fg',
      this.bordered() && 'border border-default',
    );
  }

  protected listClasses(): string {
    const columns = {
      1: 'sm:grid-cols-1',
      2: 'sm:grid-cols-2',
      3: 'sm:grid-cols-3',
      4: 'sm:grid-cols-4',
    }[this.columns()];
    return cn('grid grid-cols-1 gap-x-6 gap-y-5', columns, this.bordered() ? 'p-5' : 'gap-y-6');
  }

  protected entryClasses(item: DescriptionItem): string {
    return cn(item.span === 2 && 'sm:col-span-2');
  }

  protected displayValue(value: string | number | boolean | null | undefined): string {
    if (value === null || value === undefined || value === '') return '—';
    return typeof value === 'boolean' ? (value ? 'Sí' : 'No') : String(value);
  }
}
