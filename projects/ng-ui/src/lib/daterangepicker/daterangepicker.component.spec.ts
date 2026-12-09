import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { DateRangePickerComponent, DateRangeValue } from './daterangepicker.component';

@Component({
  selector: 'daterangepicker-host',
  standalone: true,
  imports: [DateRangePickerComponent, FormsModule],
  template: `
    <ui-daterangepicker
      [placeholder]="placeholder()"
      [startPlaceholder]="startPlaceholder()"
      [endPlaceholder]="endPlaceholder()"
      [format]="format()"
      [locale]="locale() || null"
      [min]="min()"
      [max]="max()"
      [name]="name()"
      [invalid]="invalid()"
      [disabled]="disabled()"
      [ngModel]="value()"
      (ngModelChange)="value.set($event)"
    />
  `,
})
class DateRangePickerHost {
  readonly value = signal<DateRangeValue>(null);
  readonly placeholder = signal('');
  readonly startPlaceholder = signal('Desde');
  readonly endPlaceholder = signal('Hasta');
  readonly format = signal('');
  readonly locale = signal('');
  readonly min = signal('');
  readonly max = signal('');
  readonly name = signal('');
  readonly invalid = signal(false);
  readonly disabled = signal(false);
}

describe('DateRangePickerComponent', () => {
  let fixture: ComponentFixture<DateRangePickerHost>;
  let host: DateRangePickerHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DateRangePickerHost],
      providers: [{ provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(DateRangePickerHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function startInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector(
      'input[data-range-input="start"]',
    ) as HTMLInputElement;
  }

  function endInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input[data-range-input="end"]') as HTMLInputElement;
  }

  function comp(): DateRangePickerComponent {
    return fixture.debugElement.query(By.directive(DateRangePickerComponent))
      .componentInstance as DateRangePickerComponent;
  }

  function calendar(role: string): HTMLDivElement | null {
    return document.querySelector<HTMLDivElement>(`[data-calendar="${role}"]`);
  }

  function dayIn(role: string, day: number): HTMLButtonElement | undefined {
    const grid = calendar(role);
    return Array.from(grid?.querySelectorAll('button') ?? []).find(
      (b) => b.textContent?.trim() === `${day}`,
    );
  }

  function overlayEl(): HTMLElement {
    return document.querySelector('.cdk-overlay-container') as HTMLElement;
  }

  function panelButtons(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll('.cdk-overlay-container button'));
  }

  function panelButton(prefix: string): HTMLButtonElement | undefined {
    return panelButtons().find((b) => (b.textContent ?? '').trim().startsWith(prefix));
  }

  function panelButtonExact(text: string): HTMLButtonElement | undefined {
    return panelButtons().find((b) => (b.textContent ?? '').trim() === text);
  }

  function navButtons(label: string): HTMLButtonElement[] {
    const overlay = document.querySelector('.cdk-overlay-container');
    return Array.from(document.querySelectorAll(`[aria-label="${label}"]`)).filter((el) =>
      overlay?.contains(el),
    ) as HTMLButtonElement[];
  }

  function typeInto(input: HTMLInputElement, value: string): void {
    input.value = value;
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    fixture.detectChanges();
  }

  function typeDelete(input: HTMLInputElement, value: string): void {
    input.value = value;
    input.dispatchEvent(
      new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }),
    );
    fixture.detectChanges();
  }

  function openStart(): void {
    startInput().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
  }

  it('renders two inputs with placeholders when empty', () => {
    expect(startInput().placeholder).toBe('Desde');
    expect(endInput().placeholder).toBe('Hasta');
    expect(startInput().value).toBe('');
    expect(endInput().value).toBe('');
  });

  it('forwards name, numeric inputmode and disables autofill on both inputs', () => {
    host.name.set('period');
    fixture.detectChanges();
    expect(startInput().getAttribute('name')).toBe('period-start');
    expect(endInput().getAttribute('name')).toBe('period-end');
    expect(startInput().getAttribute('inputmode')).toBe('numeric');
    expect(endInput().getAttribute('autocomplete')).toBe('off');
  });

  it('reflects a programmatic value in both inputs', () => {
    comp().writeValue(['2026-08-10', '2026-08-20']);
    fixture.detectChanges();
    expect(startInput().value).toBe('10/08/2026');
    expect(endInput().value).toBe('20/08/2026');
  });

  it('uses the locale input override to switch to MM/DD/yyyy', () => {
    host.locale.set('en-US');
    comp().writeValue(['2026-08-10', '2026-08-20']);
    fixture.detectChanges();
    expect(startInput().value).toBe('08/10/2026');
    expect(endInput().value).toBe('08/20/2026');
  });

  it('opens two calendars when focusing the start input', () => {
    startInput().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    expect((comp() as any).activeSide()).toBe('start');
    expect(calendar('start')).toBeTruthy();
    expect(calendar('end')).toBeTruthy();
  });

  it('selects start date on start input, advances to end in same container, and assigns both inputs', () => {
    comp().writeValue(['2026-08-01', '2026-08-31']);
    fixture.detectChanges();
    startInput().dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    dayIn('start', 10)?.click();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    expect((comp() as any).activeSide()).toBe('end');
    expect(startInput().value).toBe('10/08/2026');

    dayIn('end', 20)?.click();
    fixture.detectChanges();
    expect(host.value()).toEqual(['2026-08-10', '2026-08-20']);
    expect(endInput().value).toBe('20/08/2026');
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('allows focusing the end input directly to change the end date', () => {
    comp().writeValue(['2026-08-10', '2026-08-20']);
    fixture.detectChanges();
    endInput().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).activeSide()).toBe('end');

    dayIn('end', 25)?.click();
    fixture.detectChanges();
    expect(host.value()).toEqual(['2026-08-10', '2026-08-25']);
    expect(endInput().value).toBe('25/08/2026');
  });

  it('closes when clicking outside', () => {
    startInput().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);

    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('clears both inputs when clicking clear', () => {
    comp().writeValue(['2026-08-10', '2026-08-20']);
    fixture.detectChanges();
    startInput().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    (comp() as any).clear();
    fixture.detectChanges();
    expect(host.value()).toBeNull();
    expect(startInput().value).toBe('');
    expect(endInput().value).toBe('');
  });

  it('resets start if clicking a day earlier than current start while on end side', () => {
    comp().writeValue(['2026-08-15', '2026-08-25']);
    fixture.detectChanges();
    endInput().dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    dayIn('start', 10)?.click();
    fixture.detectChanges();
    expect(startInput().value).toBe('10/08/2026');
    expect(endInput().value).toBe('');
    expect((comp() as any).activeSide()).toBe('end');
  });

  it('respects min/max disabled dates and supports hover preview', () => {
    host.min.set('2026-08-05');
    host.max.set('2026-08-25');
    comp().writeValue(['2026-08-10', '2026-08-20']);
    fixture.detectChanges();
    startInput().dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    const day2 = dayIn('start', 2);
    expect(day2?.disabled).toBe(true);
    day2?.click();
    fixture.detectChanges();
    expect((comp() as any).start()).toBe('2026-08-10');

    const day15 = dayIn('start', 15);
    day15?.dispatchEvent(new Event('mouseenter'));
    fixture.detectChanges();
    expect((comp() as any).hoverCell()).not.toBeNull();
    day15?.dispatchEvent(new Event('mouseleave'));
    fixture.detectChanges();
    expect((comp() as any).hoverCell()).toBeNull();
  });

  it('supports typing masked dates in start and end inputs and keyboard navigation', () => {
    startInput().value = '10082026';
    startInput().dispatchEvent(new InputEvent('input', { bubbles: true }));
    fixture.detectChanges();
    expect(startInput().value).toBe('10/08/2026');

    endInput().value = '20082026';
    endInput().dispatchEvent(new InputEvent('input', { bubbles: true }));
    fixture.detectChanges();
    expect(endInput().value).toBe('20/08/2026');
    expect(host.value()).toEqual(['2026-08-10', '2026-08-20']);

    startInput().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);

    startInput().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('supports month/year mode switching, shiftView, toggle, and setDisabledState', () => {
    comp().writeValue(['2026-08-10', '2026-09-20']);
    fixture.detectChanges();

    const toggleBtn = fixture.nativeElement.querySelector(
      'button[aria-label]',
    ) as HTMLButtonElement;
    toggleBtn.click();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);

    (comp() as any).shiftView('start', 1);
    (comp() as any).shiftView('end', 1);
    (comp() as any).toggleMode('start');
    expect((comp() as any).startMode()).toBe('year');
    (comp() as any).selectYear('start', 2027);
    expect((comp() as any).startMode()).toBe('month');
    (comp() as any).selectMonth('start', 3);
    expect((comp() as any).startMode()).toBe('day');

    (comp() as any).toggleMode('end');
    (comp() as any).selectYear('end', 2027);
    (comp() as any).selectMonth('end', 4);
    expect((comp() as any).endMode()).toBe('day');

    toggleBtn.click();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);

    comp().setDisabledState(true);
    fixture.detectChanges();
    expect(startInput().disabled).toBe(true);
    expect(endInput().disabled).toBe(true);
  });

  it('switches the active side through the panel tabs and focuses the matching input', () => {
    openStart();
    expect(overlayEl()).toBeTruthy();

    const endTab = panelButton('Hasta:')!;
    const mousedown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    endTab.dispatchEvent(mousedown);
    expect(mousedown.defaultPrevented).toBe(true);
    endTab.click();
    fixture.detectChanges();

    expect((comp() as any).activeSide()).toBe('end');
    expect(document.activeElement).toBe(endInput());
    expect(endInput().getAttribute('aria-expanded')).toBe('true');
    expect(startInput().getAttribute('aria-expanded')).toBe('false');

    panelButton('Desde:')!.click();
    fixture.detectChanges();
    expect((comp() as any).activeSide()).toBe('start');
    expect(document.activeElement).toBe(startInput());
    expect(startInput().getAttribute('aria-expanded')).toBe('true');
  });

  it('navigates months with the prev/next buttons on both calendars', () => {
    comp().writeValue(['2026-08-10', '2026-09-20']);
    fixture.detectChanges();
    openStart();

    expect(panelButton('Agosto 2026')).toBeTruthy();
    expect(panelButton('Septiembre 2026')).toBeTruthy();

    const prevMousedown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    const startPrev = navButtons('Mes anterior')[0];
    startPrev.dispatchEvent(prevMousedown);
    expect(prevMousedown.defaultPrevented).toBe(true);
    startPrev.click();
    fixture.detectChanges();
    expect(panelButton('Julio 2026')).toBeTruthy();

    navButtons('Mes siguiente')[0].click();
    fixture.detectChanges();
    expect(panelButton('Agosto 2026')).toBeTruthy();

    navButtons('Mes siguiente')[1].click();
    fixture.detectChanges();
    expect(panelButton('Octubre 2026')).toBeTruthy();

    navButtons('Mes anterior')[1].click();
    fixture.detectChanges();
    expect(panelButton('Septiembre 2026')).toBeTruthy();
  });

  it('renders the year and month grids and selects them on the start side', () => {
    comp().writeValue(['2026-08-10', '2026-09-20']);
    fixture.detectChanges();
    openStart();

    panelButton('Agosto 2026')!.click();
    fixture.detectChanges();
    expect(panelButton('Años')).toBeTruthy();
    expect(panelButtonExact('2016')).toBeTruthy();
    expect(panelButtonExact('2027')).toBeTruthy();

    const year = panelButtonExact('2027')!;
    const mousedown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    year.dispatchEvent(mousedown);
    expect(mousedown.defaultPrevented).toBe(true);
    year.click();
    fixture.detectChanges();
    expect((comp() as any).startMode()).toBe('month');
    expect(panelButton('2027')).toBeTruthy();

    const month = panelButtonExact('Mar')!;
    const monthMousedown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    month.dispatchEvent(monthMousedown);
    expect(monthMousedown.defaultPrevented).toBe(true);
    month.click();
    fixture.detectChanges();
    expect((comp() as any).startMode()).toBe('day');
    expect(panelButton('Marzo 2027')).toBeTruthy();
    expect(calendar('start')!.querySelectorAll('button').length).toBe(42);
  });

  it('renders the year and month grids and selects them on the end side', () => {
    comp().writeValue(['2026-08-10', '2026-09-20']);
    fixture.detectChanges();
    openStart();
    panelButton('Hasta:')!.click();
    fixture.detectChanges();

    panelButton('Septiembre 2026')!.click();
    fixture.detectChanges();
    expect(panelButton('Años')).toBeTruthy();

    panelButtonExact('2027')!.click();
    fixture.detectChanges();
    expect((comp() as any).endMode()).toBe('month');
    expect(panelButton('2027')).toBeTruthy();

    panelButtonExact('May')!.click();
    fixture.detectChanges();
    expect((comp() as any).endMode()).toBe('day');
    expect(panelButton('Mayo 2027')).toBeTruthy();
    expect(calendar('end')!.querySelectorAll('button').length).toBe(42);
  });

  it('shifts the year page and month view with navigation in non-day modes', () => {
    comp().writeValue(['2026-08-10', '2026-09-20']);
    fixture.detectChanges();
    openStart();
    panelButton('Agosto 2026')!.click();
    fixture.detectChanges();

    expect(panelButtonExact('2016')).toBeTruthy();
    navButtons('Mes siguiente')[0].click();
    fixture.detectChanges();
    expect(panelButtonExact('2039')).toBeTruthy();
    expect(panelButtonExact('2016')).toBeFalsy();

    navButtons('Mes anterior')[0].click();
    fixture.detectChanges();
    expect(panelButtonExact('2016')).toBeTruthy();

    panelButtonExact('2026')!.click();
    fixture.detectChanges();
    expect((comp() as any).startMode()).toBe('month');
    expect(panelButton('2026')).toBeTruthy();

    navButtons('Mes siguiente')[0].click();
    fixture.detectChanges();
    expect(panelButton('2027')).toBeTruthy();
  });

  it('keeps the popover open and switches side when clicking the other input', () => {
    openStart();
    endInput().click();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    expect((comp() as any).activeSide()).toBe('end');
    expect((comp() as any).overlayRef).toBeTruthy();
  });

  it('selects a start date after the current end and clears the end', () => {
    comp().writeValue(['2026-08-10', '2026-08-15']);
    fixture.detectChanges();
    openStart();

    dayIn('start', 20)!.click();
    fixture.detectChanges();
    expect(startInput().value).toBe('20/08/2026');
    expect(endInput().value).toBe('');
    expect((comp() as any).start()).toBe('2026-08-20');
    expect((comp() as any).end()).toBeNull();
    expect((comp() as any).activeSide()).toBe('end');
  });

  it('selects an end date when no start exists yet and focuses the start input', () => {
    openStart();
    endInput().click();
    fixture.detectChanges();
    dayIn('end', 15)!.click();
    fixture.detectChanges();
    expect((comp() as any).end()).not.toBeNull();
    expect((comp() as any).activeSide()).toBe('start');
    expect(document.activeElement).toBe(startInput());
    expect(host.value()).toBeNull();
  });

  it('commits typed dates on blur and rejects invalid or out-of-range text', () => {
    openStart();
    typeInto(startInput(), '10082026');
    typeInto(endInput(), '20082026');
    expect(host.value()).toEqual(['2026-08-10', '2026-08-20']);

    startInput().dispatchEvent(new Event('blur'));
    endInput().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(startInput().value).toBe('10/08/2026');
    expect(endInput().value).toBe('20/08/2026');
    expect(host.value()).toEqual(['2026-08-10', '2026-08-20']);

    typeInto(startInput(), '32082026');
    startInput().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(startInput().value).toBe('10/08/2026');
    expect(host.value()).toEqual(['2026-08-10', '2026-08-20']);

    host.min.set('2026-08-05');
    fixture.detectChanges();
    typeInto(startInput(), '01082026');
    startInput().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect((comp() as any).start()).toBe('2026-08-10');
    expect(host.value()).toEqual(['2026-08-10', '2026-08-20']);

    host.max.set('2026-08-25');
    fixture.detectChanges();
    typeInto(endInput(), '30082026');
    endInput().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect((comp() as any).end()).toBe('2026-08-20');
    expect(host.value()).toEqual(['2026-08-10', '2026-08-20']);
  });

  it('does not commit an end date that is earlier than the start on blur', () => {
    comp().writeValue(['2026-08-20', '2026-08-25']);
    fixture.detectChanges();
    typeInto(endInput(), '10082026');
    endInput().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect((comp() as any).value()).toEqual(['2026-08-20', '2026-08-25']);
    expect((comp() as any).end()).toBe('2026-08-10');
    expect(endInput().value).toBe('10/08/2026');
  });

  it('handles deleting keystrokes without appending separators', () => {
    typeDelete(startInput(), '10/08');
    expect(startInput().value).toBe('10/08');

    typeDelete(startInput(), '10');
    expect(startInput().value).toBe('10');
    startInput().dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    host.format.set('yyyy/MM/dd');
    fixture.detectChanges();
    typeDelete(startInput(), '2026/08');
    expect(startInput().value).toBe('2026/08');
  });

  it('masks and commits dates for the yyyy/MM/dd format', () => {
    host.format.set('yyyy/MM/dd');
    fixture.detectChanges();

    typeInto(startInput(), '20260810');
    expect(startInput().value).toBe('2026/08/10');
    typeInto(endInput(), '20260920');
    expect(endInput().value).toBe('2026/09/20');
    expect(host.value()).toEqual(['2026-08-10', '2026-09-20']);
  });

  it('masks MM/dd/yyyy dates for the en-US locale', () => {
    host.locale.set('en-US');
    fixture.detectChanges();

    typeInto(startInput(), '08102026');
    expect(startInput().value).toBe('08/10/2026');
    typeInto(endInput(), '09202026');
    expect(endInput().value).toBe('09/20/2026');
    expect(host.value()).toEqual(['2026-08-10', '2026-09-20']);
  });

  it('accepts ISO text pasted into the inputs', () => {
    typeInto(startInput(), '2026-08-10');
    typeInto(endInput(), '2026-08-20');
    expect(host.value()).toEqual(['2026-08-10', '2026-08-20']);
  });

  it('does not open while disabled and reflects expanded state while enabled', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    startInput().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
    const chevron = fixture.nativeElement.querySelector(
      'button[aria-label="Alternar rango de fechas"]',
    ) as HTMLButtonElement;
    expect(chevron.disabled).toBe(true);

    host.disabled.set(false);
    comp().setDisabledState(false);
    fixture.detectChanges();
    expect((comp() as any).disabled()).toBe(false);
    expect((comp() as any).formDisabled()).toBe(false);
    expect(startInput().disabled).toBe(false);
    openStart();
    expect((comp() as any).isOpen()).toBe(true);
    expect(startInput().getAttribute('aria-expanded')).toBe('true');
    expect(endInput().getAttribute('aria-expanded')).toBe('false');
  });

  it('applies invalid field styling through the invalid input', () => {
    const container = (): HTMLElement =>
      fixture.nativeElement.querySelector('ui-daterangepicker div.relative > div');
    expect(container().className).not.toContain('border-danger');
    host.invalid.set(true);
    fixture.detectChanges();
    expect(container().className).toContain('border-danger');
  });

  it('falls back to the pattern placeholder when custom placeholders are empty', () => {
    host.startPlaceholder.set('');
    host.endPlaceholder.set('');
    host.placeholder.set('');
    fixture.detectChanges();
    expect(startInput().placeholder).toBe('dd/mm/yyyy');
    expect(endInput().placeholder).toBe('dd/mm/yyyy');

    host.placeholder.set('rango');
    fixture.detectChanges();
    expect(startInput().placeholder).toBe('rango');
    expect(endInput().placeholder).toBe('rango');
  });

  it('highlights range days and previews the hover range', () => {
    comp().writeValue(['2026-08-10', '2026-08-20']);
    fixture.detectChanges();
    openStart();

    expect(dayIn('start', 10)!.className).toContain('bg-brand-500');
    expect(dayIn('start', 20)!.className).toContain('bg-brand-500');
    expect(dayIn('start', 15)!.className).toContain('bg-brand-500/10');

    (comp() as any).close();
    fixture.detectChanges();
    comp().writeValue(['2026-08-10', null] as any);
    fixture.detectChanges();
    openStart();
    panelButton('Hasta:')!.click();
    fixture.detectChanges();

    dayIn('start', 25)!.dispatchEvent(new Event('mouseenter'));
    fixture.detectChanges();
    expect((comp() as any).hoverCell()).not.toBeNull();
    expect(dayIn('start', 20)!.className).toContain('bg-brand-500/10');

    dayIn('start', 25)!.dispatchEvent(new Event('mouseleave'));
    fixture.detectChanges();
    expect((comp() as any).hoverCell()).toBeNull();
    expect(dayIn('start', 20)!.className).not.toContain('bg-brand-500/10');
  });

  it('clears the range from the panel clear button', () => {
    comp().writeValue(['2026-08-10', '2026-08-20']);
    fixture.detectChanges();
    openStart();

    const clear = panelButton('Limpiar')!;
    const mousedown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    clear.dispatchEvent(mousedown);
    expect(mousedown.defaultPrevented).toBe(true);
    clear.click();
    fixture.detectChanges();

    expect(host.value()).toBeNull();
    expect(startInput().value).toBe('');
    expect(endInput().value).toBe('');
    expect((comp() as any).activeSide()).toBe('start');
  });

  it('prevents default on day cell mousedown for both calendars', () => {
    comp().writeValue(['2026-08-10', '2026-08-20']);
    fixture.detectChanges();
    openStart();

    const startDown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    dayIn('start', 15)!.dispatchEvent(startDown);
    expect(startDown.defaultPrevented).toBe(true);

    const endDown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    dayIn('end', 15)!.dispatchEvent(endDown);
    expect(endDown.defaultPrevented).toBe(true);
  });

  it('closes on an outside pointerdown through the overlay subscription', async () => {
    openStart();
    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('closes on Escape pressed inside the overlay', async () => {
    openStart();
    const ref = (comp() as any).overlayRef;
    ref.overlayElement.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await fixture.whenStable();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('syncs open state when the overlay is detached externally', async () => {
    openStart();
    const ref = (comp() as any).overlayRef;
    ref.detach();
    await fixture.whenStable();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
    expect((comp() as any).overlayRef).toBeNull();
  });

  it('commits typed dates and closes on Enter', () => {
    comp().writeValue(['2026-08-10', '2026-08-20']);
    fixture.detectChanges();
    openStart();
    typeInto(startInput(), '12082026');
    typeInto(endInput(), '22082026');
    startInput().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();

    expect((comp() as any).isOpen()).toBe(false);
    expect(host.value()).toEqual(['2026-08-12', '2026-08-22']);
    expect(startInput().value).toBe('12/08/2026');
    expect(endInput().value).toBe('22/08/2026');
  });

  it('advances the end view when a typed start date is in a later month', () => {
    openStart();
    typeInto(startInput(), '10022030');
    expect((comp() as any).start()).toBe('2030-02-10');
    expect((comp() as any).endView()).toEqual({ year: 2030, month: 1 });
  });

  it('closes the panel through the chevron toggle button', () => {
    openStart();
    const chevron = fixture.nativeElement.querySelector(
      'button[aria-label="Alternar rango de fechas"]',
    ) as HTMLButtonElement;
    chevron.click();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
  });
});
