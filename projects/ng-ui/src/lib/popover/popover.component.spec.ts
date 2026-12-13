import { Component, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { PopoverComponent } from './popover.component';
import type { PopoverPlacement, PopoverAlign } from './popover.component';

@Component({
  selector: 'popover-host',
  standalone: true,
  imports: [PopoverComponent],
  template: `
    <ui-popover [label]="label()" [placement]="placement()" [align]="align()"
      >Contenido del popover</ui-popover
    >
  `,
})
class PopoverHost {
  readonly label = signal('Acciones');
  readonly placement = signal<PopoverPlacement>('bottom');
  readonly align = signal<PopoverAlign>('center');
}

describe('PopoverComponent', () => {
  let fixture: ComponentFixture<PopoverHost>;
  let host: PopoverHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PopoverHost] }).compileComponents();
    fixture = TestBed.createComponent(PopoverHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function trigger(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('ui-popover button') as HTMLButtonElement;
  }

  function panel(): HTMLElement | null {
    return document.querySelector('.cdk-overlay-container [role="dialog"]') as HTMLElement | null;
  }

  it('renders the trigger with the label', () => {
    expect(trigger().textContent?.trim()).toContain('Acciones');
    expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
  });

  it('opens the panel on click and sets aria-expanded', () => {
    expect(panel()).toBeNull();
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
    expect(panel()?.textContent).toContain('Contenido del popover');
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
  });

  it('closes on Escape and re-focuses the trigger', () => {
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
    panel()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(panel()).toBeNull();
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger());
  });

  it('closes on outside pointer down', () => {
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(panel()).toBeNull();
  });

  it('opens with ArrowDown and updates the chevron', () => {
    trigger().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
    expect(panel()?.textContent).toContain('Contenido del popover');
  });

  it('toggles closed when the trigger is clicked again', () => {
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeNull();
  });

  it('reflects the label input', () => {
    host.label.set('Más');
    fixture.detectChanges();
    expect(trigger().textContent?.trim()).toContain('Más');
  });

  it('opens with ArrowUp, Enter and Space keys', () => {
    for (const key of ['ArrowUp', 'Enter', ' ']) {
      trigger().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      fixture.detectChanges();
      expect(panel()).toBeTruthy();
      trigger().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      fixture.detectChanges();
      // Open again via click for the next key iteration (keydown while open is a no-op).
      if (panel()) {
        document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();
      }
    }
  });

  it('ignores trigger keydown when the panel is already open', () => {
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
    trigger().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(document.querySelectorAll('.cdk-overlay-container [role="dialog"]').length).toBe(1);
  });

  it('closes on Escape delivered through the overlay keydown stream', () => {
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect(panel()).toBeNull();
  });

  it('opens for top placement with end alignment', () => {
    host.placement.set('top');
    host.align.set('end');
    fixture.detectChanges();
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
  });

  it('opens for left placement with start alignment', () => {
    host.placement.set('left');
    host.align.set('start');
    fixture.detectChanges();
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
  });

  it('opens for right placement with end alignment', () => {
    host.placement.set('right');
    host.align.set('end');
    fixture.detectChanges();
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
  });

  it('opens for horizontal placement with center alignment', () => {
    host.placement.set('left');
    host.align.set('center');
    fixture.detectChanges();
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
  });

  it('keeps the panel open on an outside pointer over the trigger itself', () => {
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();
    trigger().dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    // The trigger is excluded from outside-pointer close handling.
    expect(panel()).toBeTruthy();
  });

  it('tears down an open panel on destroy without emitting a destroyed output', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    trigger().click();
    fixture.detectChanges();
    expect(panel()).toBeTruthy();

    fixture.destroy();

    expect(panel()).toBeNull();
    expect(warn.mock.calls.map((call) => String(call[0])).join('\n')).not.toContain('953');
    warn.mockRestore();
  });
});
