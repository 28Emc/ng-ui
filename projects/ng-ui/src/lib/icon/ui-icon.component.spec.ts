import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LucideRocket, type LucideIconInput } from '@lucide/angular';
import { UiIconComponent } from './ui-icon.component';

@Component({
  selector: 'icon-host',
  standalone: true,
  imports: [UiIconComponent],
  template: `
    <ui-icon
      [name]="name()"
      [icon]="icon()"
      [size]="size()"
      [strokeWidth]="strokeWidth()"
      [title]="title()"
    />
  `,
})
class IconHost {
  readonly name = signal('settings');
  readonly icon = signal<LucideIconInput | null>(null);
  readonly size = signal(20);
  readonly strokeWidth = signal(2);
  readonly title = signal('');
}

describe('UiIconComponent', () => {
  let fixture: ComponentFixture<IconHost>;
  let host: IconHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [IconHost] }).compileComponents();
    fixture = TestBed.createComponent(IconHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  const svg = () => fixture.nativeElement.querySelector('svg') as SVGElement;

  it('renders an SVG icon by registered name', () => {
    expect(svg()).toBeTruthy();
    expect(svg().getAttribute('width')).toBe('20');
    expect(svg().getAttribute('height')).toBe('20');
    expect(svg().getAttribute('stroke-width')).toBe('2');
  });

  it('renders an explicit Lucide icon via [icon] input', () => {
    host.icon.set(LucideRocket);
    fixture.detectChanges();
    expect(svg().querySelectorAll('path').length).toBeGreaterThan(0);
  });

  it('falls back to alert-circle and warns on unknown icon name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    host.name.set('non-existent-icon');
    fixture.detectChanges();
    expect(warn).toHaveBeenCalledWith('Icon "non-existent-icon" not found in UI_ICON_MAP');
    expect(svg()).toBeTruthy();
    warn.mockRestore();
  });

  it('renders without warning when name is empty and no icon is provided', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    host.name.set('');
    fixture.detectChanges();
    expect(warn).not.toHaveBeenCalled();
    expect(svg()).toBeTruthy();
    warn.mockRestore();
  });

  it('adds a title element when title is provided', () => {
    host.title.set('Configuración');
    fixture.detectChanges();
    expect(svg().querySelector('title')?.textContent).toBe('Configuración');
  });
});
