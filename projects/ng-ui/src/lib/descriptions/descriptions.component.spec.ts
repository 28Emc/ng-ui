import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  DescriptionsComponent,
  type DescriptionItem,
  type DescriptionsColumns,
} from './descriptions.component';

@Component({
  standalone: true,
  imports: [DescriptionsComponent],
  template: `
    <ui-descriptions
      [items]="items()"
      [columns]="columns()"
      [bordered]="bordered()"
      title="Pedido"
      subtitle="Información actual"
      ariaLabel="Detalles del pedido"
    />
  `,
})
class DescriptionsHost {
  readonly items = signal<DescriptionItem[]>([
    { label: 'Estado', value: 'En tránsito' },
    { label: 'Cliente', value: 'Ana Torres', description: 'Cuenta verificada' },
    { label: 'Total', value: 245.5, span: 2 },
  ]);
  readonly columns = signal<DescriptionsColumns>(2);
  readonly bordered = signal(true);
}

describe('DescriptionsComponent', () => {
  let fixture: ComponentFixture<DescriptionsHost>;
  let host: DescriptionsHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DescriptionsHost] }).compileComponents();
    fixture = TestBed.createComponent(DescriptionsHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders semantic labels and values', () => {
    expect(fixture.nativeElement.querySelectorAll('dl').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('dt').length).toBe(3);
    expect(fixture.nativeElement.querySelectorAll('dd').length).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('Ana Torres');
  });

  it('renders title and subtitle', () => {
    expect(fixture.nativeElement.textContent).toContain('Pedido');
    expect(fixture.nativeElement.textContent).toContain('Información actual');
  });

  it('shows empty values as an em dash', () => {
    host.items.set([{ label: 'Referencia', value: null }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('—');
  });

  it('supports custom render functions', () => {
    host.items.set([
      { label: 'Importe', value: 10, render: (item) => `$${String(item.value)} USD` },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('$10 USD');
  });

  it('supports columns and borderless presentation', () => {
    host.columns.set(4);
    host.bordered.set(false);
    fixture.detectChanges();
    const section = fixture.nativeElement.querySelector('section') as HTMLElement;
    const list = fixture.nativeElement.querySelector('dl') as HTMLElement;
    expect(section.classList.contains('border')).toBe(false);
    expect(list.classList.contains('sm:grid-cols-4')).toBe(true);
  });

  it('applies span to an entry', () => {
    const entries = fixture.nativeElement.querySelectorAll('dl > div') as NodeListOf<HTMLElement>;
    expect(entries[2].classList.contains('sm:col-span-2')).toBe(true);
  });
});
