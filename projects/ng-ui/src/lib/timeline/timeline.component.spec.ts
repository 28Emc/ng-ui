import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimelineComponent, type TimelineItem } from './timeline.component';

@Component({
  standalone: true,
  imports: [TimelineComponent],
  template: `
    <ui-timeline
      [items]="items()"
      [layout]="layout()"
      [loading]="loading()"
      [emptyMessage]="emptyMessage()"
      ariaLabel="Actividad"
    />
  `,
})
class TimelineHost {
  readonly items = signal<TimelineItem[]>([
    { id: 1, title: 'Pedido creado', time: '09:10', status: 'success' },
    {
      id: 2,
      title: 'Ana confirmó el envío',
      description: 'El paquete salió del centro de distribución.',
      time: '10:30',
      status: 'brand',
      avatarName: 'Ana Torres',
    },
    { id: 3, title: 'Entrega completada', time: '14:05', status: 'info', icon: 'check-circle' },
  ]);
  readonly layout = signal<'vertical' | 'horizontal'>('vertical');
  readonly loading = signal(false);
  readonly emptyMessage = signal('No hay eventos');
}

describe('TimelineComponent', () => {
  let fixture: ComponentFixture<TimelineHost>;
  let host: TimelineHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TimelineHost] }).compileComponents();
    fixture = TestBed.createComponent(TimelineHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders items in source order', () => {
    const titles = Array.from(
      fixture.nativeElement.querySelectorAll('ol li h3') as NodeListOf<HTMLElement>,
    ).map((heading) => heading.textContent?.trim());
    expect(titles).toEqual(['Pedido creado', 'Ana confirmó el envío', 'Entrega completada']);
  });

  it('renders descriptions, timestamps and status labels', () => {
    expect(fixture.nativeElement.textContent).toContain('El paquete salió del centro');
    expect(fixture.nativeElement.textContent).toContain('09:10');
    expect(fixture.nativeElement.textContent).toContain('Completado');
  });

  it('renders avatars and icons', () => {
    expect(fixture.nativeElement.querySelector('ui-avatar')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('ui-icon')).not.toBeNull();
  });

  it('switches to horizontal layout', () => {
    host.layout.set('horizontal');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ol').classList.contains('flex')).toBe(true);
  });

  it('shows loading skeletons', () => {
    host.loading.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('ui-skeleton').length).toBeGreaterThan(0);
  });

  it('shows empty state', () => {
    host.items.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No hay eventos');
  });
});
