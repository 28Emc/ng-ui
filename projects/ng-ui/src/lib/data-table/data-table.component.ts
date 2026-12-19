import {
  Component,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { EmptyStateComponent } from '../feedback/empty-state.component';
import { SkeletonComponent } from '../feedback/skeleton.component';
import { LocaleService } from '../locale/locale.service';
import { PaginationComponent } from '../pagination/pagination.component';
import { cn } from '../utils/cn';

export interface DataTableColumn<T = any> {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  align?: 'left' | 'center' | 'right';
  render?: (row: T) => string | number;
}

export interface DataTableSort {
  column: string;
  direction: 'asc' | 'desc';
}

@Component({
  selector: 'ui-data-table',
  standalone: true,
  imports: [EmptyStateComponent, PaginationComponent, SkeletonComponent],
  template: `
    <div class="space-y-3">
      @if (filterable()) {
        <input
          type="search"
          [value]="filterQuery()"
          [attr.aria-label]="locale.translate('dataTableFilter')"
          [placeholder]="locale.translate('dataTableFilter')"
          (input)="onFilterInput($event)"
          class="h-9 w-full max-w-sm rounded-lg border border-default bg-surface px-3 text-sm text-fg placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
        />
      }

      <div class="max-h-[36rem] overflow-auto rounded-xl border border-default">
        <table class="w-full border-collapse text-sm">
          <thead [class]="stickyHeader() ? 'sticky top-0 z-10 bg-surface-2' : 'bg-surface-2'">
            <tr>
              @if (selectable()) {
                <th scope="col" class="w-10 px-3 py-3 text-left">
                  <input
                    type="checkbox"
                    [checked]="allVisibleSelected()"
                    [indeterminate]="someVisibleSelected()"
                    [attr.aria-label]="locale.translate('dataTableSelectAll')"
                    (change)="toggleAllVisible($event)"
                    class="size-4 accent-brand-500"
                  />
                </th>
              }
              @for (column of columns(); track column.key) {
                <th scope="col" [class]="headerClasses(column)" [attr.aria-sort]="sortAria(column)">
                  @if (column.sortable) {
                    <button
                      type="button"
                      [class]="
                        cn(
                          'inline-flex items-center gap-1.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50',
                          alignClass(column)
                        )
                      "
                      (click)="sort(column.key)"
                    >
                      <span>{{ column.label }}</span>
                      <span aria-hidden="true">
                        {{
                          sortState().column === column.key
                            ? sortState().direction === 'asc'
                              ? '↑'
                              : '↓'
                            : '↕'
                        }}
                      </span>
                    </button>
                  } @else {
                    {{ column.label }}
                  }
                </th>
              }
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            @if (loading()) {
              @for (_ of skeletonRows(); track $index) {
                <tr>
                  @if (selectable()) {
                    <td class="px-3 py-3"><ui-skeleton height="1rem" width="1rem" /></td>
                  }
                  @for (column of columns(); track column.key) {
                    <td [class]="cellClasses(column)">
                      <ui-skeleton height="1rem" [width]="skeletonWidth(column.key)" />
                    </td>
                  }
                </tr>
              }
            } @else if (pageRows().length === 0) {
              <tr>
                <td [attr.colspan]="columns().length + (selectable() ? 1 : 0)" class="p-0">
                  <ui-empty-state
                    [title]="
                      filterQuery()
                        ? locale.translate('dataTableNoResults')
                        : locale.translate('dataTableEmpty')
                    "
                  />
                </td>
              </tr>
            } @else {
              @for (row of pageRows(); track trackRow(row); let rowIndex = $index) {
                <tr [class]="rowClasses()" (click)="rowClick.emit(row)">
                  @if (selectable()) {
                    <td class="px-3 py-3">
                      <input
                        type="checkbox"
                        [checked]="isSelected(row)"
                        [attr.aria-label]="
                          locale.translate('dataTableSelectRow', { row: rowIndex + 1 })
                        "
                        (click)="$event.stopPropagation()"
                        (change)="toggleRow(row)"
                        class="size-4 accent-brand-500"
                      />
                    </td>
                  }
                  @for (column of columns(); track column.key) {
                    <td [class]="cellClasses(column)">
                      @if (column.render) {
                        {{ column.render(row) }}
                      } @else {
                        {{ getValue(row, column.key) }}
                      }
                    </td>
                  }
                </tr>
              }
            }
          </tbody>
        </table>
      </div>

      @if (showPagination() && !loading()) {
        <ui-pagination [(page)]="page" [pageSize]="pageSize()" [total]="processedRows().length" />
      }
    </div>
  `,
})
export class DataTableComponent<T = any> {
  readonly columns = input.required<DataTableColumn<T>[]>();
  readonly data = input<T[]>([]);
  readonly trackBy = input<(row: T) => unknown>((row: T) => (row as { id?: unknown }).id ?? row);
  readonly pageSize = input(10);
  readonly page = model(1);
  readonly sortState = model<DataTableSort>({ column: '', direction: 'asc' });
  readonly filterQuery = model('');
  readonly filterable = input(true, { transform: booleanAttribute });
  readonly selectable = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly stickyHeader = input(true, { transform: booleanAttribute });
  readonly showPagination = input(true, { transform: booleanAttribute });
  readonly striped = input(false, { transform: booleanAttribute });

  readonly rowClick = output<T>();
  readonly selectionChange = output<T[]>();

  protected readonly locale = inject(LocaleService);
  protected readonly cn = cn;
  private readonly selected = signal<Set<unknown>>(new Set());

  protected readonly skeletonRows = computed(() =>
    Array.from({ length: Math.min(this.pageSize(), 5) }, (_, index) => index),
  );

  protected readonly filteredRows = computed(() => {
    const query = this.filterQuery().trim().toLocaleLowerCase();
    if (!query) return this.data();
    return this.data().filter((row) =>
      this.columns()
        .filter((column) => column.filterable !== false)
        .some((column) =>
          String(this.getValue(row, column.key)).toLocaleLowerCase().includes(query),
        ),
    );
  });

  protected readonly processedRows = computed(() => {
    const { column, direction } = this.sortState();
    if (!column) return this.filteredRows();
    return [...this.filteredRows()].sort((a, b) => {
      const av = String(this.getValue(a, column));
      const bv = String(this.getValue(b, column));
      const cmp = av.localeCompare(bv, undefined, { numeric: true });
      return direction === 'asc' ? cmp : -cmp;
    });
  });

  protected readonly pageRows = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.processedRows().slice(start, start + this.pageSize());
  });

  protected readonly allVisibleSelected = computed(
    () => this.pageRows().length > 0 && this.pageRows().every((row) => this.isSelected(row)),
  );

  protected readonly someVisibleSelected = computed(
    () => !this.allVisibleSelected() && this.pageRows().some((row) => this.isSelected(row)),
  );

  constructor() {
    effect(() => {
      const totalPages = Math.max(1, Math.ceil(this.processedRows().length / this.pageSize()));
      if (this.page() > totalPages) this.page.set(totalPages);
    });
  }

  protected onFilterInput(event: Event): void {
    this.filterQuery.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected sort(column: string): void {
    const current = this.sortState();
    this.sortState.set({
      column,
      direction: current.column === column && current.direction === 'asc' ? 'desc' : 'asc',
    });
    this.page.set(1);
  }

  protected sortAria(column: DataTableColumn<T>): 'ascending' | 'descending' | null {
    if (!column.sortable || this.sortState().column !== column.key) return null;
    return this.sortState().direction === 'asc' ? 'ascending' : 'descending';
  }

  protected trackRow(row: T): unknown {
    return this.trackBy()(row);
  }

  protected getValue(row: T, key: string): unknown {
    return (row as Record<string, unknown>)?.[key] ?? '';
  }

  protected isSelected(row: T): boolean {
    return this.selected().has(this.trackRow(row));
  }

  protected toggleRow(row: T): void {
    const next = new Set(this.selected());
    const key = this.trackRow(row);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    this.selected.set(next);
    this.emitSelection();
  }

  protected toggleAllVisible(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const next = new Set(this.selected());
    for (const row of this.pageRows()) {
      const key = this.trackRow(row);
      if (checked) next.add(key);
      else next.delete(key);
    }
    this.selected.set(next);
    this.emitSelection();
  }

  private emitSelection(): void {
    const keys = this.selected();
    this.selectionChange.emit(this.data().filter((row) => keys.has(this.trackRow(row))));
  }

  protected headerClasses(column: DataTableColumn<T>): string {
    return cn(
      'border-b border-default px-4 py-3 text-left text-xs font-medium text-muted',
      column.align === 'center' && 'text-center',
      column.align === 'right' && 'text-right',
    );
  }

  protected cellClasses(column: DataTableColumn<T>): string {
    return cn(
      'px-4 py-3',
      column.align === 'center' && 'text-center',
      column.align === 'right' && 'text-right',
    );
  }

  protected alignClass(column: DataTableColumn<T>): string {
    return column.align === 'right'
      ? 'justify-end'
      : column.align === 'center'
        ? 'justify-center'
        : 'justify-start';
  }

  protected rowClasses(): string {
    return cn(
      'cursor-pointer transition-colors hover:bg-surface-2',
      this.striped() && 'even:bg-surface-2',
    );
  }

  protected skeletonWidth(key: string): string {
    return key.length % 2 === 0 ? '75%' : '55%';
  }
}
