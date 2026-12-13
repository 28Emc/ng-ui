import { Component, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ChipComponent, type ChipVariant } from './chip.component';
import { LocaleService } from '../locale/locale.service';

@Component({
  selector: 'chip-host',
  standalone: true,
  imports: [ChipComponent],
  template: `
    <ui-chip
      [label]="label()"
      [variant]="variant()"
      [removable]="removable()"
      [showIcon]="showIcon()"
      [disabled]="disabled()"
      (removed)="onRemoved()"
    />
  `,
})
class ChipHost {
  readonly label = signal('Etiqueta');
  readonly variant = signal<ChipVariant>('default');
  readonly removable = signal(false);
  readonly showIcon = signal(false);
  readonly disabled = signal(false);
  removedCount = 0;

  onRemoved(): void {
    this.removedCount += 1;
  }
}

describe('ChipComponent', () => {
  let fixture: ComponentFixture<ChipHost>;
  let host: ChipHost;
  let locale: LocaleService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ChipHost] }).compileComponents();
    fixture = TestBed.createComponent(ChipHost);
    host = fixture.componentInstance;
    locale = TestBed.inject(LocaleService);
    fixture.detectChanges();
  });

  function chip(): HTMLElement {
    return fixture.nativeElement.querySelector('ui-chip') as HTMLElement;
  }

  function removeButton(): HTMLButtonElement | null {
    return chip().querySelector('button');
  }

  it('renders the label and the default variant classes', () => {
    expect(chip().textContent).toContain('Etiqueta');
    expect(chip().classList.contains('inline-flex')).toBe(true);
    expect(chip().classList.contains('bg-surface-2')).toBe(true);
  });

  it('applies the selected variant classes', () => {
    host.variant.set('brand');
    fixture.detectChanges();
    expect(chip().classList.contains('text-brand-700')).toBe(true);
  });

  it('renders no button when it is not removable', () => {
    expect(removeButton()).toBeNull();
  });

  it('renders an accessible remove button and emits removed once per click', () => {
    host.removable.set(true);
    fixture.detectChanges();

    const button = removeButton();
    expect(button?.type).toBe('button');
    expect(button?.getAttribute('aria-label')).toBe(`${locale.translate('remove')} Etiqueta`);

    button?.click();
    fixture.detectChanges();
    expect(host.removedCount).toBe(1);
  });

  it('prevents the mousedown default so fields keep their focus', () => {
    host.removable.set(true);
    fixture.detectChanges();

    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    removeButton()?.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('disables the remove button without emitting', () => {
    host.removable.set(true);
    host.disabled.set(true);
    fixture.detectChanges();

    const button = removeButton();
    expect(button?.disabled).toBe(true);
    button?.click();
    fixture.detectChanges();
    expect(host.removedCount).toBe(0);
    expect(chip().classList.contains('text-muted')).toBe(true);
    expect(chip().classList.contains('opacity-50')).toBe(false);
  });

  it('renders a decorative icon only when requested', () => {
    expect(chip().querySelector('[aria-hidden="true"]')).toBeNull();
    host.showIcon.set(true);
    fixture.detectChanges();
    expect(chip().querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});
