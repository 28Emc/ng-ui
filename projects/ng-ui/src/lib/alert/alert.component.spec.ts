import { Component, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AlertComponent, type AlertVariant } from './alert.component';
import { LocaleService } from '../locale/locale.service';

@Component({
  selector: 'alert-host',
  standalone: true,
  imports: [AlertComponent],
  template: `
    <ui-alert
      [variant]="variant()"
      [title]="title()"
      [dismissible]="dismissible()"
      [closeLabel]="closeLabel()"
      (dismissed)="dismissCount.set(dismissCount() + 1)"
    >
      <p>El proceso terminó correctamente.</p>
    </ui-alert>
  `,
})
class AlertHost {
  readonly variant = signal<AlertVariant>('info');
  readonly title = signal('');
  readonly dismissible = signal(false);
  readonly closeLabel = signal('');
  readonly dismissCount = signal(0);
}

describe('AlertComponent', () => {
  let fixture: ComponentFixture<AlertHost>;
  let host: AlertHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AlertHost] }).compileComponents();
    fixture = TestBed.createComponent(AlertHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function alert(): HTMLElement {
    return fixture.nativeElement.querySelector('.rounded-xl') as HTMLElement;
  }

  it('renders an info alert as a status region by default', () => {
    expect(alert().getAttribute('role')).toBe('status');
    expect(alert().classList.contains('border-info/30')).toBe(true);
    expect(alert().classList.contains('bg-info/10')).toBe(true);
  });

  it('projects the message', () => {
    expect(alert().textContent).toContain('El proceso terminó correctamente.');
  });

  it('renders the title only when provided', () => {
    expect(alert().querySelector('p.font-medium')).toBeNull();

    host.title.set('Guardado');
    fixture.detectChanges();
    expect(alert().querySelector('p.font-medium')?.textContent).toContain('Guardado');
  });

  it('uses an assertive role for warning and danger variants', () => {
    host.variant.set('warning');
    fixture.detectChanges();
    expect(alert().getAttribute('role')).toBe('alert');

    host.variant.set('danger');
    fixture.detectChanges();
    expect(alert().getAttribute('role')).toBe('alert');
  });

  it('renders the icon matching the variant', () => {
    const icon = alert().querySelector('svg') as SVGElement;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.classList.contains('text-info-strong')).toBe(true);

    host.variant.set('success');
    fixture.detectChanges();
    expect(
      (alert().querySelector('svg') as SVGElement).classList.contains('text-success-strong'),
    ).toBe(true);
  });

  it('does not render a close button unless dismissible', () => {
    expect(alert().querySelector('button')).toBeNull();
  });

  it('dismisses with a localized close label and emits once', () => {
    host.dismissible.set(true);
    fixture.detectChanges();

    const locale = TestBed.inject(LocaleService);
    const button = alert().querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe(locale.translate('close'));

    button.click();
    fixture.detectChanges();
    expect(host.dismissCount()).toBe(1);
    expect(fixture.nativeElement.querySelector('.rounded-xl')).toBeNull();
  });

  it('honors a custom close label', () => {
    host.dismissible.set(true);
    host.closeLabel.set('Descartar aviso');
    fixture.detectChanges();
    expect(alert().querySelector('button')?.getAttribute('aria-label')).toBe('Descartar aviso');
  });
});
