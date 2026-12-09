import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { DatePickerComponent } from './datepicker.component';

@Component({
  selector: 'datepicker-host',
  standalone: true,
  imports: [DatePickerComponent, FormsModule],
  template: `
    <ui-datepicker
      [placeholder]="placeholder()"
      [locale]="locale() || null"
      [min]="min()"
      [max]="max()"
      [name]="name()"
      [format]="format()"
      [ngModel]="value()"
      (ngModelChange)="value.set($event)"
    />
  `,
})
class DatePickerHost {
  readonly value = signal<string | null>(null);
  readonly placeholder = signal('Elige una fecha');
  readonly locale = signal('');
  readonly min = signal('');
  readonly max = signal('');
  readonly name = signal('');
  readonly format = signal('');
}

@Component({
  selector: 'bare-datepicker-host',
  standalone: true,
  imports: [DatePickerComponent],
  template: `<ui-datepicker />`,
})
class BareDatePickerHost {}

describe('DatePickerComponent', () => {
  let fixture: ComponentFixture<DatePickerHost>;
  let host: DatePickerHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatePickerHost],
      providers: [{ provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(DatePickerHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function input(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
  }

  function comp(): DatePickerComponent {
    return fixture.debugElement.query(By.directive(DatePickerComponent))
      .componentInstance as DatePickerComponent;
  }

  function dayButtons(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll('button')) as HTMLButtonElement[];
  }

  it('shows the placeholder when empty', () => {
    expect(input().placeholder).toBe('Elige una fecha');
    expect(input().value).toBe('');
  });

  it('forwards name, numeric inputmode and disables autofill', () => {
    host.name.set('birthDate');
    fixture.detectChanges();
    expect(input().getAttribute('name')).toBe('birthDate');
    expect(input().getAttribute('inputmode')).toBe('numeric');
    expect(input().getAttribute('autocomplete')).toBe('off');
  });

  it('reflects a programmatic value as dd/mm/yyyy', () => {
    comp().writeValue('2026-08-15');
    fixture.detectChanges();
    expect(input().value).toBe('15/08/2026');
  });

  it('opens the calendar on focus and selects a day', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    const day = dayButtons().find((b) => b.textContent?.trim() === '15');
    expect(day).toBeTruthy();
    day?.click();
    fixture.detectChanges();
    expect(host.value()).toBe(
      `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-15`,
    );
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('keeps the calendar open when clicking the trigger again', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('click'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
  });

  it('commits a typed date in dd/MM/yyyy on blur', () => {
    input().value = '15/08/2026';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBe('2026-08-15');
    expect(input().value).toBe('15/08/2026');
  });

  it('commits a typed ISO date on blur', () => {
    input().value = '2026-08-15';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBe('2026-08-15');
  });

  it('reverts an invalid typed date on blur', () => {
    input().value = '99/99/9999';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBeNull();
    expect(input().value).toBe('');
  });

  it('rejects a typed date outside min/max', () => {
    host.min.set('2026-08-10');
    host.max.set('2026-08-20');
    fixture.detectChanges();
    input().value = '05/08/2026';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBeNull();
  });

  it('accepts dd/MM/yyyy format (es-PE locale)', () => {
    input().value = '10/02/1991';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBe('1991-02-10');
    expect(input().value).toBe('10/02/1991');
  });

  it('uses the locale input override to switch to MM/DD/yyyy', () => {
    host.placeholder.set('');
    host.locale.set('en-US');
    fixture.detectChanges();
    expect(input().placeholder).toBe('mm/dd/yyyy');
    input().value = '02/10/1991';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBe('1991-02-10');
    expect(input().value).toBe('02/10/1991');
  });

  it('localizes calendar month names and action labels', () => {
    host.locale.set('en-US');
    comp().writeValue('2026-08-15');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const panelText = document.body.textContent ?? '';
    expect(panelText).toContain('August');
    expect(panelText).toContain('Today');
    expect(input().getAttribute('aria-label')).toBe('Select date');
  });

  it('commits typed dd/MM/yyyy and updates calendar view', () => {
    input().value = '10/02/1991';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBe('1991-02-10');
    const compInstance = comp();
    expect((compInstance as any).view().month).toBe(1); // Feb (0-indexed)
    expect((compInstance as any).view().year).toBe(1991);
  });

  it('clears on invalid typed date', () => {
    input().value = '10/01/100';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBeNull();
    expect(input().value).toBe('');
  });

  it('clears on empty input blur', () => {
    input().value = '';
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBeNull();
    expect(input().value).toBe('');
  });

  it('does not emit when the selected day is out of range', () => {
    host.min.set('2026-08-10');
    host.max.set('2026-08-20');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const outOfRange = dayButtons().find((b) => b.textContent?.trim() === '5');
    expect(outOfRange?.disabled).toBe(true);
  });

  it('clears the value when writeValue receives null', () => {
    comp().writeValue('2026-08-15');
    fixture.detectChanges();
    comp().writeValue(null);
    fixture.detectChanges();
    expect(input().value).toBe('');
  });

  it('auto-masks typed digits into dd/MM/yyyy format', () => {
    const el = input();
    el.value = '10022026';
    el.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }));
    fixture.detectChanges();
    expect(el.value).toBe('10/02/2026');
  });

  it('does not force re-inserting slash on backspace deletion', () => {
    const el = input();
    el.value = '10/';
    el.dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward' }));
    fixture.detectChanges();
    expect(el.value).toBe('10');
  });

  it('supports month/year drilldown, shiftView, today, toggle, and setDisabledState', () => {
    comp().writeValue('2026-08-15');
    fixture.detectChanges();

    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);

    (comp() as any).shiftView(1);
    expect((comp() as any).view().month).toBe(8);
    (comp() as any).toggleMode();
    expect((comp() as any).mode()).toBe('year');
    (comp() as any).selectYear(2027);
    expect((comp() as any).mode()).toBe('month');
    (comp() as any).selectMonth(2);
    expect((comp() as any).mode()).toBe('day');

    (comp() as any).selectToday();
    fixture.detectChanges();
    expect(host.value()).not.toBeNull();
    expect((comp() as any).isOpen()).toBe(false);

    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);

    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);

    comp().setDisabledState(true);
    fixture.detectChanges();
    expect(input().disabled).toBe(true);
  });

  function buttonByLabel(label: string): HTMLButtonElement | undefined {
    return Array.from(document.querySelectorAll('button')).find(
      (b) => b.getAttribute('aria-label') === label,
    ) as HTMLButtonElement | undefined;
  }

  function buttonByText(text: string): HTMLButtonElement | undefined {
    return Array.from(document.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === text,
    ) as HTMLButtonElement | undefined;
  }

  function modeButton(): HTMLButtonElement | undefined {
    return Array.from(document.querySelectorAll('button')).find((b) => {
      const t = b.textContent?.trim() ?? '';
      return !b.getAttribute('aria-label') && t.includes('2026') && t.length > 4;
    }) as HTMLButtonElement | undefined;
  }

  it('navigates months with the previous/next buttons', () => {
    comp().writeValue('2026-08-15');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    const prev = buttonByLabel('Mes anterior');
    prev?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    prev?.click();
    fixture.detectChanges();
    expect((comp() as any).view().month).toBe(6); // July

    const next = buttonByLabel('Mes siguiente');
    next?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    next?.click();
    fixture.detectChanges();
    expect((comp() as any).view().month).toBe(7);
  });

  it('drilldowns day to year to month and back via the panel UI', () => {
    comp().writeValue('2026-08-15');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    const mode = modeButton();
    mode?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    mode?.click();
    fixture.detectChanges();
    expect((comp() as any).mode()).toBe('year');

    const year = buttonByText('2027');
    year?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    year?.click();
    fixture.detectChanges();
    expect((comp() as any).mode()).toBe('month');
    expect((comp() as any).view().year).toBe(2027);

    const feb = buttonByText('Feb');
    feb?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    feb?.click();
    fixture.detectChanges();
    expect((comp() as any).mode()).toBe('day');
    expect((comp() as any).view().month).toBe(1);
  });

  it('shifts years in month mode and year page in year mode', () => {
    comp().writeValue('2026-08-15');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    // day -> year
    modeButton()?.click();
    fixture.detectChanges();
    const pageStart = (comp() as any).yearPageStart();
    buttonByLabel('Mes siguiente')?.click();
    fixture.detectChanges();
    expect((comp() as any).yearPageStart()).toBe(pageStart + 12);
    expect((comp() as any).mode()).toBe('year');

    // year -> month (pick a year that exists in the shifted page)
    const chosenYear = pageStart + 12;
    buttonByText(String(chosenYear))?.click();
    fixture.detectChanges();
    expect((comp() as any).mode()).toBe('month');
    buttonByLabel('Mes siguiente')?.click();
    fixture.detectChanges();
    expect((comp() as any).view().year).toBe(chosenYear + 1);
  });

  it('selects today via the panel button', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const today = buttonByText('Hoy');
    today?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    today?.click();
    fixture.detectChanges();
    expect(host.value()).not.toBeNull();
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('does not select today when it falls outside min/max', () => {
    host.min.set('2999-01-01');
    host.max.set('2999-12-31');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    buttonByText('Hoy')?.click();
    fixture.detectChanges();
    expect(host.value()).toBeNull();

    host.min.set('2000-01-01');
    host.max.set('2000-12-31');
    fixture.detectChanges();
    buttonByText('Hoy')?.click();
    fixture.detectChanges();
    expect(host.value()).toBeNull();
  });

  it('ignores a disabled day selection', () => {
    host.min.set('2026-08-10');
    fixture.detectChanges();
    const c = comp() as any;
    c.selectDay(new Date(2026, 7, 5));
    expect(host.value()).toBeNull();
  });

  it('rejects a typed date above max', () => {
    host.min.set('2026-08-10');
    host.max.set('2026-08-20');
    fixture.detectChanges();
    input().value = '25/08/2026';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBeNull();
  });

  it('opens with ArrowUp and commits a partial typed date on Enter', () => {
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);

    input().value = '15/08';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(host.value()).toBe(`${new Date().getFullYear()}-08-15`);
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('clears via Enter when the typed query is empty', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    input().value = '15';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().value = '';
    input().dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward' }));
    fixture.detectChanges();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(host.value()).toBeNull();
    expect(input().value).toBe('');
  });

  it('masks typed digits for the yyyy/MM/dd format and auto-commits', () => {
    host.format.set('yyyy/MM/dd');
    fixture.detectChanges();
    const el = input();
    el.value = '20260805';
    el.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }));
    fixture.detectChanges();
    expect(el.value).toBe('2026/08/05');
    expect(host.value()).toBe('2026-08-05');
  });

  it('does not re-open an already open overlay', () => {
    input().dispatchEvent(new Event('focus'));
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
  });

  it('handles overlay detach by clearing open state', () => {
    comp().writeValue('2026-08-15');
    fixture.detectChanges();
    const c = comp() as any;
    c.open();
    expect(c.isOpen()).toBe(true);
    c.overlayRef.detach();
    expect(c.isOpen()).toBe(false);
    expect(c.overlayRef).toBeNull();
  });

  it('uses default change/touch handlers when not bound to forms', () => {
    const bare = TestBed.createComponent(BareDatePickerHost);
    bare.detectChanges();
    const c = bare.debugElement.query(By.directive(DatePickerComponent))
      .componentInstance as DatePickerComponent;
    c.writeValue('2026-08-15');
    bare.detectChanges();
    expect(() => (c as any).selectDay(new Date(2026, 7, 20))).not.toThrow();
    bare.destroy();
  });
});
