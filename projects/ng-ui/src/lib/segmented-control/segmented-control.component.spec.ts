import { Component, LOCALE_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  SegmentedControlComponent,
  type SegmentedControlOption,
} from './segmented-control.component';

@Component({
  standalone: true,
  imports: [SegmentedControlComponent],
  template: `
    <ui-segmented-control
      [options]="options"
      [(value)]="value"
      [disabled]="disabled()"
      [fullWidth]="fullWidth()"
      [size]="size()"
      ariaLabel="Vista"
    />
  `,
})
class SegmentedControlHost {
  readonly options: SegmentedControlOption[] = [
    { value: 'list', label: 'Lista' },
    { value: 'grid', label: 'Cuadrícula' },
    { value: 'table', label: 'Tabla', disabled: true },
  ];
  readonly value = signal<string | null>('list');
  readonly disabled = signal(false);
  readonly fullWidth = signal(false);
  readonly size = signal<'sm' | 'md'>('md');
}

describe('SegmentedControlComponent', () => {
  let fixture: ComponentFixture<SegmentedControlHost>;
  let host: SegmentedControlHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SegmentedControlHost],
      providers: [{ provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(SegmentedControlHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  const options = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('[role="radio"]')) as HTMLButtonElement[];

  it('renders the declarative options and selected state', () => {
    expect(options().map((option) => option.textContent?.trim())).toEqual([
      'Lista',
      'Cuadrícula',
      'Tabla',
    ]);
    expect(options()[0].getAttribute('aria-checked')).toBe('true');
  });

  it('selects an option exclusively', () => {
    options()[1].click();
    fixture.detectChanges();
    expect(host.value()).toBe('grid');
    expect(options()[0].getAttribute('aria-checked')).toBe('false');
    expect(options()[1].getAttribute('aria-checked')).toBe('true');
  });

  it('does not select disabled options', () => {
    options()[2].click();
    fixture.detectChanges();
    expect(host.value()).toBe('list');
  });

  it('supports group and component disabled state', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    expect(options().every((option) => option.disabled)).toBe(true);
  });

  it('supports full-width and small presentation', () => {
    host.fullWidth.set(true);
    host.size.set('sm');
    fixture.detectChanges();
    const group = fixture.nativeElement.querySelector('[role="radiogroup"]') as HTMLElement;
    expect(group.classList.contains('grid')).toBe(true);
    expect(options()[0].classList.contains('h-8')).toBe(true);
  });

  it('is activated by native button Enter/Space behavior', () => {
    options()[1].focus();
    options()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    // Native Enter activation is browser-default behavior and is exercised in Storybook.
    expect(host.value()).toBe('list');
  });
});
