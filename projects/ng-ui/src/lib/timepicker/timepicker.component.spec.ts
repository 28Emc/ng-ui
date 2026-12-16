import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { TimePickerComponent } from './timepicker.component';
import { LocaleService } from '../locale/locale.service';

@Component({
  selector: 'timepicker-host',
  standalone: true,
  imports: [TimePickerComponent, FormsModule],
  template: `
    <ui-timepicker
      [placeholder]="placeholder()"
      [min]="min()"
      [max]="max()"
      [format]="format()"
      [minuteStep]="minuteStep()"
      [name]="name()"
      [invalid]="invalid()"
      [ngModel]="value()"
      (ngModelChange)="value.set($event)"
    />
  `,
})
class TimePickerHost {
  readonly value = signal<string | null>(null);
  readonly placeholder = signal('Elige una hora');
  readonly min = signal('');
  readonly max = signal('');
  readonly format = signal('');
  readonly minuteStep = signal(1);
  readonly name = signal('');
  readonly invalid = signal(false);
}

@Component({
  selector: 'bare-timepicker-host',
  standalone: true,
  imports: [TimePickerComponent],
  template: `<ui-timepicker />`,
})
class BareTimePickerHost {}

describe('TimePickerComponent', () => {
  let fixture: ComponentFixture<TimePickerHost>;
  let host: TimePickerHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimePickerHost],
      providers: [LocaleService, { provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(TimePickerHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function input(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
  }

  function comp(): TimePickerComponent {
    return fixture.debugElement.query(By.directive(TimePickerComponent))
      .componentInstance as TimePickerComponent;
  }

  function hourButtons(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll('[data-role="hour"]')) as HTMLButtonElement[];
  }

  function minuteButtons(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll('[data-role="minute"]')) as HTMLButtonElement[];
  }

  it('shows the placeholder when empty', () => {
    expect(input().placeholder).toBe('Elige una hora');
    expect(input().value).toBe('');
  });

  it('forwards name, numeric inputmode and disables autofill', () => {
    host.name.set('startTime');
    fixture.detectChanges();
    expect(input().getAttribute('name')).toBe('startTime');
    expect(input().getAttribute('inputmode')).toBe('numeric');
    expect(input().getAttribute('autocomplete')).toBe('off');
  });

  it('reflects a programmatic value as HH:mm', () => {
    comp().writeValue('14:30');
    fixture.detectChanges();
    expect(input().value).toBe('14:30');
  });

  it('renders 12h format when requested', () => {
    comp().writeValue('14:30');
    host.format.set('h:mm a');
    fixture.detectChanges();
    expect(input().value).toBe('02:30 PM');
  });

  it('opens the overlay on focus and selects hour + minute', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    const hour = hourButtons().find((b) => b.textContent?.trim() === '14');
    expect(hour).toBeTruthy();
    hour?.click();
    fixture.detectChanges();
    const minute = minuteButtons().find((b) => b.textContent?.trim() === '30');
    minute?.click();
    fixture.detectChanges();
    expect(host.value()).toBe('14:30');
  });

  it('commits a typed HH:mm on blur', () => {
    input().value = '14:30';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBe('14:30');
    expect(input().value).toBe('14:30');
  });

  it('auto-masks typed digits into HH:mm', () => {
    const el = input();
    el.value = '1430';
    el.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }));
    fixture.detectChanges();
    expect(el.value).toBe('14:30');
  });

  it('commits a 12h typed time with period', () => {
    host.format.set('h:mm a');
    fixture.detectChanges();
    input().value = '2:30 PM';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBe('14:30');
  });

  it('rejects an invalid typed time on blur', () => {
    input().value = '25:99';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBeNull();
    expect(input().value).toBe('');
  });

  it('rejects a typed time outside min/max', () => {
    host.min.set('08:00');
    host.max.set('18:00');
    fixture.detectChanges();
    input().value = '20:00';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBeNull();
  });

  it('clears on empty input blur', () => {
    input().value = '';
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBeNull();
    expect(input().value).toBe('');
  });

  it('disables out-of-range hour buttons', () => {
    host.min.set('08:00');
    host.max.set('18:00');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const early = hourButtons().find((b) => b.textContent?.trim() === '06');
    const late = hourButtons().find((b) => b.textContent?.trim() === '20');
    expect(early?.disabled).toBe(true);
    expect(late?.disabled).toBe(true);
  });

  it('toggles AM/PM and converts the value in 12h mode', () => {
    host.format.set('h:mm a');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const pm = Array.from(document.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'PM',
    );
    pm?.click();
    fixture.detectChanges();
    expect(host.value()).toBe('21:00'); // default preview 09:00 AM → PM
  });

  it('clears the value when writeValue receives null', () => {
    comp().writeValue('14:30');
    fixture.detectChanges();
    comp().writeValue(null);
    fixture.detectChanges();
    expect(input().value).toBe('');
  });

  it('supports Escape, outside click, and setDisabledState', () => {
    comp().writeValue('14:30');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);

    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);

    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);

    comp().setDisabledState(true);
    fixture.detectChanges();
    expect(input().disabled).toBe(true);
  });

  function panelButton(label: string): HTMLButtonElement | undefined {
    return Array.from(document.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === label,
    ) as HTMLButtonElement | undefined;
  }

  it('derives the placeholder from an empty placeholder and the format mode', () => {
    host.placeholder.set('');
    fixture.detectChanges();
    expect(input().placeholder).toBe('HH:mm');

    host.format.set('h:mm a');
    fixture.detectChanges();
    expect(input().placeholder).toBe('hh:mm');
  });

  it('treats a custom format that does not start with h as 24h', () => {
    comp().writeValue('14:30');
    host.format.set('minutes');
    fixture.detectChanges();
    expect(input().value).toBe('14:30');
  });

  it('toggles the overlay open and closed via the chevron button', () => {
    const toggleBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Alternar hora"]',
    ) as HTMLButtonElement;
    toggleBtn.click();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);

    toggleBtn.click();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('does not re-open an already open overlay', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    // Second focus calls open() again while the overlay already exists.
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
  });

  it('opens via ArrowUp and steps the minute with ArrowDown/ArrowUp', () => {
    host.minuteStep.set(5);
    fixture.detectChanges();
    comp().writeValue('09:05');
    fixture.detectChanges();

    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);

    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(host.value()).toBe('09:10');

    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    fixture.detectChanges();
    expect(host.value()).toBe('09:05');
  });

  it('commits typed input and closes on Enter', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    input().value = '14:30';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(host.value()).toBe('14:30');
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('selects hours in 12h mode converting AM and PM hours', () => {
    host.format.set('h:mm a');
    fixture.detectChanges();
    comp().writeValue('09:15');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    // Clicking the "02" hour keeps AM → 02:15
    const two = hourButtons().find((b) => b.textContent?.trim() === '02');
    two?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    two?.click();
    fixture.detectChanges();
    expect(host.value()).toBe('02:15');

    // Switch to PM then pick "12" → 12:15
    panelButton('PM')?.click();
    fixture.detectChanges();
    const twelve = hourButtons().find((b) => b.textContent?.trim() === '12');
    twelve?.click();
    fixture.detectChanges();
    expect(host.value()).toBe('12:15');
  });

  it('ignores a period toggle to the already active period', () => {
    host.format.set('h:mm a');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    // Default preview hour is 09 → AM is already active.
    panelButton('AM')?.click();
    fixture.detectChanges();
    expect(host.value()).toBeNull();
  });

  it('selects the current time via the Ahora button', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const now = panelButton('Ahora');
    expect(now?.disabled).toBe(false);
    now?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    now?.click();
    fixture.detectChanges();
    expect(host.value()).toMatch(/^\d{2}:\d{2}$/);
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('disables minute buttons outside the min/max window', () => {
    host.min.set('09:30');
    host.max.set('09:45');
    fixture.detectChanges();
    comp().writeValue('09:30');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const early = minuteButtons().find((b) => b.textContent?.trim() === '00');
    const inRange = minuteButtons().find((b) => b.textContent?.trim() === '30');
    const late = minuteButtons().find((b) => b.textContent?.trim() === '50');
    expect(early?.disabled).toBe(true);
    expect(inRange?.disabled).toBe(false);
    expect(late?.disabled).toBe(true);
  });

  it('does not crash when min/max have invalid formats', () => {
    host.min.set('not-a-time');
    host.max.set('99:00');
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(hourButtons().length).toBe(24);
    const first = hourButtons()[0];
    expect(first.disabled).toBe(false);
  });

  it('renders 12h display for midnight and noon', () => {
    host.format.set('h:mm a');
    fixture.detectChanges();
    comp().writeValue('00:30');
    fixture.detectChanges();
    expect(input().value).toBe('12:30 AM');
    comp().writeValue('12:30');
    fixture.detectChanges();
    expect(input().value).toBe('12:30 PM');
  });

  it('parses 12-hour typed input with a period including 12 AM/PM', () => {
    host.format.set('h:mm a');
    fixture.detectChanges();

    input().value = '12:30 AM';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBe('00:30');

    input().value = '12:30 PM';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBe('12:30');
  });

  it('parses a 12-hour typed time without minutes', () => {
    host.format.set('h:mm a');
    fixture.detectChanges();
    input().value = '2 PM';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBe('14:00');
  });

  it('rejects a typed 12-hour hour outside 1-12', () => {
    host.format.set('h:mm a');
    fixture.detectChanges();
    input().value = '13:00 PM';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBeNull();
  });

  it('rejects a typed 24-hour hour above 23', () => {
    input().value = '25:00';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(host.value()).toBeNull();
  });

  it('appends a colon after two typed digits', () => {
    const el = input();
    el.value = '14';
    el.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }));
    fixture.detectChanges();
    expect(el.value).toBe('14:');
  });

  it('applies invalid field classes', () => {
    host.invalid.set(true);
    fixture.detectChanges();
    const field = fixture.nativeElement.querySelector('div > div') as HTMLElement;
    expect(field.className).toContain('border-danger');
  });

  it('uses default change/touch handlers when not bound to forms', () => {
    const bare = TestBed.createComponent(BareTimePickerHost);
    bare.detectChanges();
    const c = bare.debugElement.query(By.directive(TimePickerComponent))
      .componentInstance as TimePickerComponent;
    c.writeValue('09:00');
    bare.detectChanges();
    expect(() => (c as any).setValueFromParts(10, 30)).not.toThrow();
    bare.destroy();
  });
});
