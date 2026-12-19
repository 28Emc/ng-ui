import { Component, LOCALE_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  DataTableComponent,
  type DataTableColumn,
  type DataTableSort,
} from './data-table.component';

interface Row {
  id: number;
  name: string;
  role: string;
  score: number;
}

@Component({
  standalone: true,
  imports: [DataTableComponent],
  template: `
    <ui-data-table
      [columns]="columns()"
      [data]="data()"
      [pageSize]="pageSize()"
      [selectable]="selectable()"
      [loading]="loading()"
      [stickyHeader]="stickyHeader()"
      [(page)]="page"
      [(sortState)]="sort"
      [(filterQuery)]="filter"
      (selectionChange)="selection.set($event)"
      (rowClick)="clicked.set($event)"
    />
  `,
})
class DataTableHost {
  readonly columns = signal<DataTableColumn<Row>[]>([
    { key: 'name', label: 'Nombre', sortable: true },
    { key: 'role', label: 'Rol' },
    { key: 'score', label: 'Puntaje', sortable: true, align: 'right' },
  ]);
  readonly data = signal<Row[]>(
    Array.from({ length: 23 }, (_, index) => ({
      id: index + 1,
      name: `Persona ${index + 1}`,
      role: index % 2 === 0 ? 'Admin' : 'Editor',
      score: (index * 7) % 23,
    })),
  );
  readonly pageSize = signal(5);
  readonly selectable = signal(true);
  readonly loading = signal(false);
  readonly stickyHeader = signal(true);
  readonly page = signal(1);
  readonly sort = signal<DataTableSort>({ column: '', direction: 'asc' });
  readonly filter = signal('');
  readonly selection = signal<Row[]>([]);
  readonly clicked = signal<Row | null>(null);
}

describe('DataTableComponent', () => {
  let fixture: ComponentFixture<DataTableHost>;
  let host: DataTableHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataTableHost],
      providers: [{ provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(DataTableHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  const bodyRows = (): HTMLTableRowElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('tbody tr')) as HTMLTableRowElement[];

  it('renders columns and the first page', () => {
    expect(
      Array.from(fixture.nativeElement.querySelectorAll('thead th') as NodeListOf<HTMLElement>).map(
        (header) => header.textContent?.trim(),
      ),
    ).toEqual(expect.arrayContaining([expect.stringContaining('Nombre')]));
    expect(bodyRows()).toHaveLength(5);
  });

  it('sorts a sortable column and exposes aria-sort', () => {
    const scoreHeader = fixture.nativeElement.querySelectorAll('thead th')[3] as HTMLElement;
    (scoreHeader.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(host.sort().column).toBe('score');
    expect(host.sort().direction).toBe('asc');
    expect(scoreHeader.getAttribute('aria-sort')).toBe('ascending');

    (scoreHeader.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.sort().direction).toBe('desc');
  });

  it('filters rows and resets to page one', () => {
    host.page.set(3);
    fixture.detectChanges();
    const filter = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;
    filter.value = 'Admin';
    filter.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(host.page()).toBe(1);
    expect(host.filter()).toBe('Admin');
    expect(bodyRows().length).toBeGreaterThan(0);
    expect(fixture.nativeElement.textContent).toContain('Admin');
  });

  it('shows filtered no-results state', () => {
    const filter = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;
    filter.value = 'no such row';
    filter.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No hay resultados para el filtro');
  });

  it('toggles a row selection and emits selected rows', () => {
    const rowCheckbox = fixture.nativeElement.querySelector(
      'tbody input[type="checkbox"]',
    ) as HTMLInputElement;
    rowCheckbox.click();
    fixture.detectChanges();

    expect(host.selection()).toEqual([host.data()[0]]);
  });

  it('selects and clears all visible rows', () => {
    const headerCheckbox = fixture.nativeElement.querySelector(
      'thead input[type="checkbox"]',
    ) as HTMLInputElement;
    headerCheckbox.click();
    fixture.detectChanges();
    expect(host.selection()).toHaveLength(5);

    headerCheckbox.click();
    fixture.detectChanges();
    expect(host.selection()).toEqual([]);
  });

  it('paginates filtered and sorted processed rows', () => {
    const next = fixture.nativeElement.querySelector(
      '[aria-label="Página siguiente"]',
    ) as HTMLButtonElement;
    next.click();
    fixture.detectChanges();
    expect(host.page()).toBe(2);
  });

  it('shows loading skeleton rows', () => {
    host.loading.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody ui-skeleton').length).toBeGreaterThan(0);
  });

  it('shows empty state for empty data', () => {
    host.data.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No hay datos');
  });

  it('emits row clicks', () => {
    (bodyRows()[0].querySelector('td:last-child') as HTMLElement).click();
    fixture.detectChanges();
    expect(host.clicked()).toEqual(host.data()[0]);
  });

  it('marks the header container sticky', () => {
    const thead = fixture.nativeElement.querySelector('thead') as HTMLElement;
    expect(thead.classList.contains('sticky')).toBe(true);
  });
});
