import { Component } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { KbdComponent } from './kbd.component';

@Component({
  selector: 'kbd-host',
  standalone: true,
  imports: [KbdComponent],
  template: `
    <ui-kbd label="Esc" key="Escape" />
    <ui-kbd label="Mayús" key="Shift" />
    <ui-kbd label="Borrar" key="Delete" />
    <ui-kbd label="A" key="A" />
    <ui-kbd label="Exp" key="Escape" variant="action" />
  `,
})
class KbdHost {}

describe('KbdComponent', () => {
  let fixture: ComponentFixture<KbdHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [KbdHost] }).compileComponents();
    fixture = TestBed.createComponent(KbdHost);
    fixture.detectChanges();
  });

  function key(index: number): HTMLElement {
    return fixture.nativeElement.querySelectorAll('ui-kbd')[index] as HTMLElement;
  }

  function inner(index: number): HTMLElement {
    return key(index).querySelector('kbd') as HTMLElement;
  }

  it('renders every key with real kbd semantics', () => {
    expect(fixture.nativeElement.querySelectorAll('ui-kbd')).toHaveLength(5);
    expect(inner(0).tagName).toBe('KBD');
    expect(inner(0).textContent).toContain('Esc');
  });

  it('uses the default variant for non-special keys', () => {
    expect(inner(0).classList.contains('bg-surface-2')).toBe(true);
    expect(inner(0).classList.contains('text-fg')).toBe(true);
  });

  it('derives the modifier variant from the key name', () => {
    expect(inner(1).classList.contains('text-brand-700')).toBe(true);
    expect(inner(1).textContent).toContain('Mayús');
  });

  it('derives the delete variant from the key name', () => {
    expect(inner(2).classList.contains('text-danger-strong')).toBe(true);
  });

  it('derives the letter variant from a single letter key', () => {
    expect(inner(3).classList.contains('bg-surface-2')).toBe(true);
    expect(inner(3).classList.contains('text-fg')).toBe(true);
  });

  it('lets an explicit variant override the derived one', () => {
    expect(inner(4).classList.contains('text-info-strong')).toBe(true);
    expect(inner(4).classList.contains('text-fg')).toBe(false);
  });
});
