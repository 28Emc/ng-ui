import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TableComponent, TableColumn, TableSort } from './table.component';

@Component({
  selector: 'table-host',
  standalone: true,
  imports: [TableComponent],
  template: `
    <ui-table
      [columns]="columns()"
      [data]="data()"
      [showPagination]="showPagination()"
      [(page)]="page"
      [(sortState)]="sort"
      (rowClick)="clicked.set($event)"
    />
  `,
})
class TableHost {
  readonly columns = signal<TableColumn[]>([
    { key: 'name', label: 'Nombre', sortable: true },
    { key: 'age', label: 'Edad', sortable: true },
  ]);
  readonly data = signal<{ name: string; age: number }[]>([
    { name: 'Ana', age: 30 },
    { name: 'Luis', age: 25 },
    { name: 'Carlos', age: 35 },
    { name: 'Diana', age: 28 },
    { name: 'Eva', age: 22 },
    { name: 'Fran', age: 40 },
    { name: 'Gaby', age: 33 },
    { name: 'Hugo', age: 27 },
    { name: 'Iris', age: 31 },
    { name: 'Juan', age: 29 },
    { name: 'Kira', age: 24 },
  ]);
  readonly page = signal(1);
  readonly sort = signal<TableSort>({ column: '', direction: 'asc' });
  readonly showPagination = signal(true);
  readonly clicked = signal<unknown>(null);
}

@Component({
  selector: 'table-alt-host',
  standalone: true,
  imports: [TableComponent],
  template: `
    <ui-table
      [columns]="columns()"
      [data]="data()"
      [pageSize]="pageSize()"
      [showPagination]="showPagination()"
      [striped]="striped()"
      [(page)]="page"
      [(sortState)]="sort"
    />
  `,
})
class TableAltHost {
  readonly columns = signal<TableColumn[]>([
    { key: 'name', label: 'Nombre' },
    { key: 'score', label: 'Puntaje', sortable: true, align: 'right' },
    { key: 'computed', label: 'Calc', render: (row: { score: number }) => `#${row.score}` },
    { key: 'missing', label: 'Falta' },
  ]);
  readonly data = signal<{ name: string; score: number }[]>(
    Array.from({ length: 23 }, (_, i) => ({ name: `N${i}`, score: i })),
  );
  readonly page = signal(1);
  readonly pageSize = signal(2);
  readonly showPagination = signal(true);
  readonly striped = signal(false);
  readonly sort = signal<TableSort>({ column: '', direction: 'asc' });
}

describe('TableComponent', () => {
  let fixture: ComponentFixture<TableHost>;
  let host: TableHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableHost, TableAltHost],
      providers: [{ provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(TableHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function createAlt(): { aFixture: ComponentFixture<TableAltHost>; alt: TableAltHost } {
    const aFixture = TestBed.createComponent(TableAltHost);
    const alt = aFixture.componentInstance;
    aFixture.detectChanges();
    return { aFixture, alt };
  }

  const rows = (): HTMLTableRowElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('tbody tr')) as HTMLTableRowElement[];
  const firstCell = (r: HTMLTableRowElement): string =>
    r.querySelector('td')?.textContent?.trim() ?? '';

  it('renders column headers', () => {
    const headers = Array.from(
      fixture.nativeElement.querySelectorAll('th') as NodeListOf<HTMLElement>,
    ).map((th) => th.textContent?.trim());
    expect(headers).toEqual(['Nombre', 'Edad']);
  });

  it('paginates to the first 10 rows', () => {
    expect(rows().length).toBe(10);
    expect(firstCell(rows()[0])).toBe('Ana');
  });

  it('shows pagination info', () => {
    expect(fixture.nativeElement.textContent).toContain('Mostrando 1–10 de 11');
  });

  it('sorts ascending on column click', () => {
    const ageTh = fixture.nativeElement.querySelectorAll('th')[1];
    ageTh.click();
    fixture.detectChanges();
    expect(host.sort().column).toBe('age');
    expect(host.sort().direction).toBe('asc');
    expect(firstCell(rows()[0])).toBe('Eva');
    expect(ageTh.getAttribute('aria-sort')).toBe('ascending');
  });

  it('toggles to descending on second click', () => {
    const ageTh = fixture.nativeElement.querySelectorAll('th')[1];
    ageTh.click();
    fixture.detectChanges();
    ageTh.click();
    fixture.detectChanges();
    expect(host.sort().direction).toBe('desc');
    expect(firstCell(rows()[0])).toBe('Fran');
  });

  it('moves to the next page', () => {
    const next = fixture.nativeElement.querySelector(
      '[aria-label="Página siguiente"]',
    ) as HTMLButtonElement;
    next.click();
    fixture.detectChanges();
    expect(host.page()).toBe(2);
    expect(rows().length).toBe(1);
    expect(firstCell(rows()[0])).toBe('Kira');
    expect(fixture.nativeElement.textContent).toContain('Mostrando 11–11 de 11');
  });

  it('goes back to the previous page', () => {
    const next = fixture.nativeElement.querySelector(
      '[aria-label="Página siguiente"]',
    ) as HTMLButtonElement;
    const prev = fixture.nativeElement.querySelector(
      '[aria-label="Página anterior"]',
    ) as HTMLButtonElement;
    next.click();
    fixture.detectChanges();
    prev.click();
    fixture.detectChanges();
    expect(host.page()).toBe(1);
    expect(firstCell(rows()[0])).toBe('Ana');
  });

  it('shows the empty message when there is no data', () => {
    host.data.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No hay datos');
  });

  it('emits rowClick on row click', () => {
    rows()[0].click();
    expect(host.clicked()).toEqual({ name: 'Ana', age: 30 });
  });

  it('resets to page 1 when sorting', () => {
    const next = fixture.nativeElement.querySelector(
      '[aria-label="Página siguiente"]',
    ) as HTMLButtonElement;
    next.click();
    fixture.detectChanges();
    expect(host.page()).toBe(2);
    const ageTh = fixture.nativeElement.querySelectorAll('th')[1];
    ageTh.click();
    fixture.detectChanges();
    expect(host.page()).toBe(1);
  });

  it('sets up the scroll wrapper as a query container', () => {
    const wrapper = fixture.nativeElement.querySelector('div.overflow-x-auto') as HTMLElement;
    expect(wrapper.classList.contains('@container')).toBe(true);
  });

  it('adds container-query sizing to cells', () => {
    const th = fixture.nativeElement.querySelector('th') as HTMLElement;
    const td = fixture.nativeElement.querySelector('td') as HTMLElement;
    expect(th.classList.contains('@narrow:px-3')).toBe(true);
    expect(th.classList.contains('@wide:px-6')).toBe(true);
    expect(td.classList.contains('@narrow:px-3')).toBe(true);
    expect(td.classList.contains('@wide:px-6')).toBe(true);
  });

  it('stacks the pagination bar and widens it at container wide', () => {
    const prevBtn = fixture.nativeElement.querySelector(
      '[aria-label="Página anterior"]',
    ) as HTMLElement;
    const bar = prevBtn.closest('.\\@container') as HTMLElement;
    expect(bar).toBeTruthy();
    expect(bar.classList.contains('flex-col')).toBe(true);
    expect(bar.classList.contains('@wide:flex-row')).toBe(true);
  });

  it('marks only sortable headers tabbable and without sort state on plain columns', () => {
    const { aFixture } = createAlt();
    const headers = Array.from(
      aFixture.nativeElement.querySelectorAll('th') as NodeListOf<HTMLElement>,
    );
    // Non-sortable column: no tabindex, no aria-sort, no sort icons.
    expect(headers[0].hasAttribute('tabindex')).toBe(false);
    expect(headers[0].hasAttribute('aria-sort')).toBe(false);
    expect(headers[0].querySelector('svg')).toBeNull();
    // Sortable column: tabbable and renders both arrow affordances.
    expect(headers[1].getAttribute('tabindex')).toBe('0');
    expect(headers[1].querySelectorAll('svg').length).toBe(2);
  });

  it('sorts with Enter/Space keyboard on a sortable header', () => {
    const { aFixture, alt } = createAlt();
    const scoreTh = aFixture.nativeElement.querySelectorAll('th')[1] as HTMLElement;

    scoreTh.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    aFixture.detectChanges();
    expect(alt.sort().column).toBe('score');
    expect(alt.sort().direction).toBe('asc');

    scoreTh.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    aFixture.detectChanges();
    expect(alt.sort().direction).toBe('desc');

    scoreTh.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    aFixture.detectChanges();
    expect(alt.sort().direction).toBe('asc');
  });

  it('ignores keyboard on a non-sortable header', () => {
    const { aFixture, alt } = createAlt();
    const nameTh = aFixture.nativeElement.querySelectorAll('th')[0] as HTMLElement;
    nameTh.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    nameTh.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    aFixture.detectChanges();
    expect(alt.sort().column).toBe('');
  });

  it('renders custom render columns, alignment and empty cells for missing keys', () => {
    const { aFixture } = createAlt();
    const firstRow = aFixture.nativeElement.querySelector('tbody tr') as HTMLTableRowElement;
    const cells = Array.from(firstRow.querySelectorAll('td')) as HTMLElement[];
    expect(cells[0].textContent?.trim()).toBe('N0');
    expect(cells[1].textContent?.trim()).toBe('0');
    expect(cells[1].classList.contains('text-right')).toBe(true);
    expect(cells[2].textContent?.trim()).toBe('#0');
    expect(cells[3].textContent?.trim()).toBe('');
  });

  it('applies striped row classes when striped is enabled', () => {
    const { aFixture, alt } = createAlt();
    alt.striped.set(true);
    aFixture.detectChanges();
    const row = aFixture.nativeElement.querySelector('tbody tr') as HTMLElement;
    expect(row.classList.contains('even:bg-surface-2')).toBe(true);
  });

  it('hides the pagination bar when showPagination is false', () => {
    const { aFixture, alt } = createAlt();
    alt.showPagination.set(false);
    aFixture.detectChanges();
    expect(aFixture.nativeElement.querySelector('[aria-label="Página siguiente"]')).toBeNull();
  });

  it('windows the page numbers around a high current page', () => {
    const { aFixture, alt } = createAlt();
    // 23 rows / pageSize 2 => 12 pages; late page clamps the visible window.
    alt.page.set(11);
    aFixture.detectChanges();
    const pageButtons = Array.from(
      aFixture.nativeElement.querySelectorAll('ui-button[aria-current], ui-button'),
    )
      .filter((b) => /^\d+$/.test((b as HTMLElement).textContent?.trim() ?? ''))
      .map((b) => (b as HTMLElement).textContent?.trim());
    expect(pageButtons).toEqual(['8', '9', '10', '11', '12']);
  });

  it('does not move past the first or last page', () => {
    const prev = fixture.nativeElement.querySelector(
      '[aria-label="Página anterior"]',
    ) as HTMLButtonElement;
    // Dispatch directly because the disabled button ignores native clicks.
    prev.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(host.page()).toBe(1);

    host.page.set(2);
    fixture.detectChanges();
    const next = fixture.nativeElement.querySelector(
      '[aria-label="Página siguiente"]',
    ) as HTMLButtonElement;
    next.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(host.page()).toBe(2);
  });

  it('navigates with the numeric page buttons', () => {
    const { aFixture, alt } = createAlt();
    const pageButtons = Array.from(
      aFixture.nativeElement.querySelectorAll('ui-button'),
    ) as HTMLElement[];
    const two = pageButtons.find((b) => b.textContent?.trim() === '2') as HTMLElement;
    two.click();
    aFixture.detectChanges();
    expect(alt.page()).toBe(2);
    expect(
      (
        aFixture.nativeElement.querySelector('ui-button[aria-current="page"]') as HTMLElement
      ).textContent?.trim(),
    ).toBe('2');
  });
});
