import { Component, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { DividerComponent, type DividerOrientation } from './divider.component';

@Component({
  selector: 'divider-host',
  standalone: true,
  imports: [DividerComponent],
  template: `
    <ui-divider [orientation]="orientation()" [label]="label()" [ariaLabel]="ariaLabel()" />
  `,
})
class DividerHost {
  readonly orientation = signal<DividerOrientation>('horizontal');
  readonly label = signal('');
  readonly ariaLabel = signal('');
}

describe('DividerComponent', () => {
  let fixture: ComponentFixture<DividerHost>;
  let host: DividerHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DividerHost] }).compileComponents();
    fixture = TestBed.createComponent(DividerHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function divider(): HTMLElement {
    return fixture.nativeElement.querySelector('ui-divider .divider') as HTMLElement;
  }

  it('renders a horizontal separator by default', () => {
    expect(divider().getAttribute('role')).toBe('separator');
    expect(divider().getAttribute('aria-orientation')).toBe('horizontal');
    expect(divider().classList.contains('is-horizontal')).toBe(true);
    expect(divider().classList.contains('has-label')).toBe(false);
  });

  it('does not render a label without a label value', () => {
    expect(divider().querySelector('.label')).toBeNull();
    expect(divider().querySelectorAll('.line')).toHaveLength(0);
  });

  it('splits the line around a centered label', () => {
    host.label.set('o');
    fixture.detectChanges();

    expect(divider().classList.contains('has-label')).toBe(true);
    expect(divider().querySelector('.label')?.textContent).toBe('o');
    expect(divider().querySelectorAll('.line')).toHaveLength(2);
  });

  it('ignores the label in vertical orientation', () => {
    host.orientation.set('vertical');
    host.label.set('o');
    fixture.detectChanges();

    expect(divider().classList.contains('is-vertical')).toBe(true);
    expect(divider().querySelector('.label')).toBeNull();
    const hostElement = fixture.nativeElement.querySelector('ui-divider') as HTMLElement;
    expect(hostElement.classList.contains('is-vertical')).toBe(true);
  });

  it('sets the vertical aria orientation and host class', () => {
    host.orientation.set('vertical');
    fixture.detectChanges();

    expect(divider().getAttribute('aria-orientation')).toBe('vertical');
    expect(divider().classList.contains('is-horizontal')).toBe(false);
  });

  it('forwards an accessible label when provided', () => {
    expect(divider().getAttribute('aria-label')).toBeNull();

    host.ariaLabel.set('Sección de facturación');
    fixture.detectChanges();
    expect(divider().getAttribute('aria-label')).toBe('Sección de facturación');
  });
});
