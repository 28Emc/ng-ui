import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ColorPickerComponent } from './color-picker.component';
import { FIELD_CONTEXT } from '../input/field-context.token';
import type { ColorFormat } from '../utils/color';
import { parseColor } from '../utils/color';

@Component({
  selector: 'color-picker-host',
  standalone: true,
  imports: [ColorPickerComponent],
  template: `
    <ui-color-picker
      [value]="value()"
      (valueChange)="value.set($event)"
      [format]="format()"
      [presets]="presets()"
      [showAlpha]="showAlpha()"
      [disabled]="disabled()"
      [invalid]="invalid()"
      [ariaLabel]="ariaLabel()"
    />
  `,
})
class ColorPickerHost {
  readonly value = signal('#0b7064');
  readonly format = signal<ColorFormat>('hex');
  readonly presets = signal<string[]>(['#0b7064', '#7c3aed']);
  readonly showAlpha = signal(false);
  readonly disabled = signal(false);
  readonly invalid = signal(false);
  readonly ariaLabel = signal('Color de marca');
}

describe('ColorPickerComponent', () => {
  let fixture: ComponentFixture<ColorPickerHost>;
  let host: ColorPickerHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColorPickerHost],
      providers: [{ provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(ColorPickerHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function trigger(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('ui-color-picker button') as HTMLButtonElement;
  }

  function panel(): HTMLElement | null {
    return document.querySelector('.cdk-overlay-container [role="dialog"]') as HTMLElement | null;
  }

  function openPanel(): HTMLElement {
    trigger().click();
    fixture.detectChanges();
    return panel()!;
  }

  function slider(label: string): HTMLInputElement {
    return panel()!.querySelector(`input[type="range"][aria-label="${label}"]`) as HTMLInputElement;
  }

  function rangeCount(): number {
    return panel()!.querySelectorAll('input[type="range"]').length;
  }

  function component(): ColorPickerComponent {
    return fixture.debugElement.query(By.directive(ColorPickerComponent))
      .componentInstance as ColorPickerComponent;
  }

  it('renders the trigger with the current value and dialog semantics', () => {
    expect(trigger().textContent).toContain('#0b7064');
    expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger().getAttribute('aria-label')).toBe('Color de marca');
    expect(panel()).toBeNull();
  });

  it('falls back to the localized label when ariaLabel is empty', () => {
    host.ariaLabel.set('');
    fixture.detectChanges();
    expect(trigger().getAttribute('aria-label')).toBe('Abrir selector de color');
  });

  it('opens a dialog panel and reflects aria-expanded', () => {
    const dialog = openPanel();
    expect(dialog).toBeTruthy();
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(dialog.querySelectorAll('input[type="range"]').length).toBe(3);
    expect(dialog.querySelector('input[type="text"]')).toBeTruthy();
  });

  it('updates the value from the hue slider', () => {
    openPanel();
    const hue = slider('Matiz');
    hue.value = '0';
    hue.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    const rgb = parseColor(host.value())!;
    expect(rgb.r).toBeGreaterThan(rgb.g);
    expect(rgb.r).toBeGreaterThan(rgb.b);
  });

  it('updates the value from the saturation and lightness sliders', () => {
    host.value.set('#ff0000');
    fixture.detectChanges();
    openPanel();

    const saturation = slider('Saturación');
    saturation.value = '0';
    saturation.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(host.value()).toBe('#808080');

    const lightness = slider('Luminosidad');
    lightness.value = '100';
    lightness.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(host.value()).toBe('#ffffff');
  });

  it('hides the alpha slider unless showAlpha is set, then emits eight-digit hex', () => {
    openPanel();
    expect(rangeCount()).toBe(3);

    host.showAlpha.set(true);
    fixture.detectChanges();
    expect(rangeCount()).toBe(4);

    host.value.set('#ff0000');
    fixture.detectChanges();
    const alpha = slider('Opacidad');
    alpha.value = '50';
    alpha.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(host.value()).toBe('#ff000080');
  });

  it('accepts a typed color and ignores invalid input', () => {
    openPanel();
    const text = panel()!.querySelector('input[type="text"]') as HTMLInputElement;

    text.value = 'rgb(0, 0, 255)';
    text.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(host.value()).toBe('#0000ff');

    text.value = 'not-a-color';
    text.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(host.value()).toBe('#0000ff');
  });

  it('applies a preset and closes the panel', () => {
    openPanel();
    const items = panel()!.querySelectorAll('button[aria-label^="#"]');
    expect(items.length).toBe(2);
    (items[1] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.value()).toBe('#7c3aed');
    expect(panel()).toBeNull();
  });

  it('emits the value in the configured format', () => {
    host.format.set('rgb');
    fixture.detectChanges();
    expect(trigger().textContent).toContain('rgb(11, 112, 100)');

    openPanel();
    const items = panel()!.querySelectorAll('button[aria-label^="#"]');
    (items[1] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.value()).toBe('rgb(124, 58, 237)');
  });

  it('closes on Escape and re-focuses the trigger', () => {
    openPanel();
    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(panel()).toBeNull();
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger());
  });

  it('closes on outside pointer down', () => {
    openPanel();
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(panel()).toBeNull();
  });

  it('parses a written value through the CVA and falls back to black', () => {
    const comp = component();
    comp.writeValue('rgb(255, 0, 0)');
    fixture.detectChanges();
    expect(trigger().textContent).toContain('#ff0000');

    comp.writeValue(null);
    fixture.detectChanges();
    expect(trigger().textContent).toContain('#000000');
  });

  it('disables the trigger through setDisabledState and the disabled input', () => {
    const comp = component();
    comp.setDisabledState(true);
    fixture.detectChanges();
    expect(trigger().disabled).toBe(true);

    comp.setDisabledState(false);
    host.disabled.set(true);
    fixture.detectChanges();
    expect(trigger().disabled).toBe(true);

    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeNull();
  });

  it('marks the trigger invalid', () => {
    host.invalid.set(true);
    fixture.detectChanges();
    expect(trigger().getAttribute('aria-invalid')).toBe('true');
  });

  it('tears down an open panel on destroy without a destroyed-output warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    openPanel();
    expect(panel()).toBeTruthy();

    fixture.destroy();

    expect(panel()).toBeNull();
    expect(warn.mock.calls.map((call) => String(call[0])).join('\n')).not.toContain('953');
    warn.mockRestore();
  });
});

describe('ColorPickerComponent field context', () => {
  let fixture: ComponentFixture<ColorPickerHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColorPickerHost],
      providers: [
        { provide: LOCALE_ID, useValue: 'es-PE' },
        {
          provide: FIELD_CONTEXT,
          useValue: {
            errorId: () => 'color-error',
            hintId: () => 'color-hint',
            required: () => true,
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ColorPickerHost);
    fixture.detectChanges();
  });

  it('inherits aria-describedby and aria-required from the field', () => {
    const trigger = fixture.nativeElement.querySelector(
      'ui-color-picker button',
    ) as HTMLButtonElement;
    expect(trigger.getAttribute('aria-describedby')).toBe('color-error color-hint');
    expect(trigger.getAttribute('aria-required')).toBe('true');
  });
});

describe('ColorPickerComponent locale', () => {
  let fixture: ComponentFixture<ColorPickerHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColorPickerHost],
      providers: [{ provide: LOCALE_ID, useValue: 'en-US' }],
    }).compileComponents();
    fixture = TestBed.createComponent(ColorPickerHost);
    fixture.componentInstance.ariaLabel.set('');
    fixture.detectChanges();
  });

  it('renders English labels when the locale is English', () => {
    const trigger = fixture.nativeElement.querySelector(
      'ui-color-picker button',
    ) as HTMLButtonElement;
    expect(trigger.getAttribute('aria-label')).toBe('Open color picker');

    trigger.click();
    fixture.detectChanges();
    const dialog = document.querySelector('.cdk-overlay-container [role="dialog"]')!;
    expect(dialog.querySelector('input[aria-label="Hue"]')).toBeTruthy();
    expect(dialog.querySelector('input[aria-label="Opacity"]')).toBeNull();
  });
});
