import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { provideRouter } from '@angular/router';
import { BreadcrumbComponent } from './breadcrumb.component';
import type { UiBreadcrumbItem } from './breadcrumb-item';

const TEST_ITEMS: UiBreadcrumbItem[] = [
  { label: 'Inicio', routerLink: ['/'] },
  { label: 'Proyectos', href: '/projects' },
  { label: 'Detalle', onClick: () => undefined },
];

@Component({
  selector: 'breadcrumb-host',
  standalone: true,
  imports: [BreadcrumbComponent],
  template: `
    <ui-breadcrumb
      [items]="items()"
      [maxItems]="maxItems()"
      [responsive]="responsive()"
      ariaLabel="Ruta de prueba"
    />
  `,
})
class BreadcrumbHost {
  readonly items = signal<UiBreadcrumbItem[]>(TEST_ITEMS);
  readonly maxItems = signal<number | null>(null);
  readonly responsive = signal(true);
}

describe('BreadcrumbComponent', () => {
  let fixture: ComponentFixture<BreadcrumbHost>;
  let host: BreadcrumbHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreadcrumbHost],
      providers: [provideRouter([]), { provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(BreadcrumbHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function labels(): string[] {
    return Array.from(fixture.nativeElement.querySelectorAll('nav a, nav button, nav span'))
      .map((el) => (el as HTMLElement).textContent?.trim() ?? '')
      .filter((text) => text.length > 0);
  }

  function visibleLabels(): string[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('nav [data-crumb]') as NodeListOf<HTMLElement>,
    ).map((el) => el.textContent?.trim() ?? '');
  }

  it('renders all items in order', () => {
    expect(labels()).toEqual(['Inicio', 'Proyectos', 'Detalle']);
  });

  it('sets the nav aria-label', () => {
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    expect(nav.getAttribute('aria-label')).toBe('Ruta de prueba');
  });

  it('renders a routerLink item as a link', () => {
    const link = fixture.debugElement.query(By.directive(RouterLink));
    expect(link).toBeTruthy();
    expect((link.nativeElement as HTMLElement).textContent?.trim()).toBe('Inicio');
  });

  it('renders an href item as an anchor', () => {
    const anchor = fixture.nativeElement.querySelector('a[href="/projects"]') as HTMLAnchorElement;
    expect(anchor).toBeTruthy();
    expect(anchor.getAttribute('aria-disabled')).toBeNull();
  });

  it('marks the last item as the current page', () => {
    const spans = Array.from(fixture.nativeElement.querySelectorAll('nav span')) as HTMLElement[];
    const current = spans.find((s) => s.getAttribute('aria-current') === 'page') as HTMLElement;
    expect(current).toBeTruthy();
    expect(current.textContent?.trim()).toBe('Detalle');
  });

  it('calls onClick when a button item is clicked', () => {
    const spy = vi.fn();
    host.items.set([{ label: 'Inicio' }, { label: 'Acción', onClick: spy }, { label: 'Final' }]);
    fixture.detectChanges();
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('nav button'),
    ) as HTMLButtonElement[];
    const action = buttons.find((b) => b.textContent?.trim() === 'Acción') as HTMLButtonElement;
    action.click();
    expect(spy).toHaveBeenCalled();
  });

  it('prevents navigation on a disabled item', () => {
    host.items.set([
      { label: 'Inicio' },
      { label: 'Bloqueado', href: '/blocked', disabled: true },
      { label: 'Final' },
    ]);
    fixture.detectChanges();
    const anchor = fixture.nativeElement.querySelector('a[href="/blocked"]') as HTMLAnchorElement;
    expect(anchor.getAttribute('aria-disabled')).toBe('true');
    const event = new MouseEvent('click', { cancelable: true });
    anchor.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('collapses the middle items with maxItems and opens the overflow menu', () => {
    const middleSpy = vi.fn();
    host.items.set([
      { label: 'Inicio', routerLink: ['/'] },
      { label: 'Oculto 1', onClick: middleSpy },
      { label: 'Oculto 2', onClick: () => undefined },
      { label: 'Oculto 3', onClick: () => undefined },
      { label: 'Actual' },
    ]);
    host.maxItems.set(2);
    fixture.detectChanges();

    expect(visibleLabels().join(',')).toBe('Inicio,Actual');
    const trigger = fixture.nativeElement.querySelector(
      'nav button[aria-label="Ver más niveles"]',
    ) as HTMLButtonElement;
    expect(trigger).toBeTruthy();

    trigger.click();
    fixture.detectChanges();
    const menu = document.body.querySelector('[role="menu"]') as HTMLElement;
    expect(menu).toBeTruthy();
    const items = Array.from(menu.querySelectorAll('[role="menuitem"]')) as HTMLElement[];
    expect(items.map((el) => el.textContent?.trim())).toEqual(['Oculto 1', 'Oculto 2', 'Oculto 3']);

    items[0].click();
    expect(middleSpy).toHaveBeenCalled();
  });

  it('collapses responsively when the content overflows', async () => {
    host.items.set([
      { label: 'Inicio', routerLink: ['/'] },
      { label: 'Uno', routerLink: ['/uno'] },
      { label: 'Dos', routerLink: ['/dos'] },
      { label: 'Tres', routerLink: ['/tres'] },
      { label: 'Actual' },
    ]);
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    Object.defineProperty(nav, 'scrollWidth', { value: 1200, configurable: true });
    Object.defineProperty(nav, 'clientWidth', { value: 200, configurable: true });
    host.items.set([
      { label: 'Inicio', routerLink: ['/'] },
      { label: 'Uno', routerLink: ['/uno'] },
      { label: 'Dos', routerLink: ['/dos'] },
      { label: 'Tres', routerLink: ['/tres'] },
      { label: 'Actual' },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(visibleLabels()).toEqual(['Inicio', 'Actual']);
    expect(
      fixture.nativeElement.querySelector('nav button[aria-label="Ver más niveles"]'),
    ).toBeTruthy();
  });

  it('closes overflow menu on Escape and outside click', () => {
    host.items.set([
      { label: 'Inicio', routerLink: ['/'] },
      { label: 'Oculto 1', onClick: () => undefined },
      { label: 'Oculto 2', onClick: () => undefined },
      { label: 'Actual' },
    ]);
    host.maxItems.set(2);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      'nav button[aria-label="Ver más niveles"]',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    const menu = document.body.querySelector('[role="menu"]') as HTMLElement;
    expect(menu).toBeTruthy();

    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();

    trigger.click();
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeTruthy();
    document.body.click();
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
  });

  function trigger(): HTMLButtonElement {
    return fixture.nativeElement.querySelector(
      'nav button[aria-label="Ver más niveles"]',
    ) as HTMLButtonElement;
  }

  function collapsedItems(middleSpy = vi.fn()): void {
    host.items.set([
      { label: 'Inicio', routerLink: ['/'] },
      { label: 'Oculto 1', onClick: middleSpy },
      { label: 'Oculto 2', onClick: () => undefined },
      { label: 'Actual' },
    ]);
    host.maxItems.set(2);
    fixture.detectChanges();
  }

  it('toggles the overflow menu closed when the trigger is clicked again', () => {
    collapsedItems();

    trigger().click();
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeTruthy();

    trigger().click();
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
  });

  it('opens the overflow menu from the trigger with ArrowDown and ArrowUp only', () => {
    collapsedItems();

    trigger().dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();

    trigger().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeTruthy();

    // Opening again while already open is a no-op.
    trigger().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(document.body.querySelectorAll('[role="menu"]')).toHaveLength(1);

    trigger().click();
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();

    trigger().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeTruthy();
  });

  it('does not register a second overlay while one is already open', () => {
    collapsedItems();

    trigger().click();
    fixture.detectChanges();
    const component = fixture.debugElement.query(By.directive(BreadcrumbComponent))
      .componentInstance as unknown as { openOverflow(): void };
    component.openOverflow();
    fixture.detectChanges();

    expect(document.body.querySelectorAll('[role="menu"]')).toHaveLength(1);
  });

  it('keeps every item visible and no hidden items when responsive is disabled', () => {
    host.responsive.set(false);
    host.items.set([
      { label: 'Inicio', routerLink: ['/'] },
      { label: 'Uno', routerLink: ['/uno'] },
      { label: 'Dos', routerLink: ['/dos'] },
      { label: 'Actual' },
    ]);
    fixture.detectChanges();

    expect(trigger()).toBeNull();
    expect(visibleLabels()).toEqual(['Inicio', 'Uno', 'Dos', 'Actual']);
  });

  it('reports no hidden items while expanded', () => {
    const component = fixture.debugElement.query(By.directive(BreadcrumbComponent))
      .componentInstance as unknown as { hiddenItems(): UiBreadcrumbItem[] };
    expect(component.hiddenItems()).toEqual([]);
  });

  it('registers and disconnects a ResizeObserver when one is available', () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    class FakeResizeObserver {
      observe = observe;
      disconnect = disconnect;
      unobserve = vi.fn();
    }
    const original = (globalThis as { ResizeObserver?: unknown }).ResizeObserver;
    (globalThis as { ResizeObserver?: unknown }).ResizeObserver = FakeResizeObserver;

    const local = TestBed.createComponent(BreadcrumbHost);
    try {
      local.detectChanges();
      expect(observe).toHaveBeenCalled();
    } finally {
      local.destroy();
      (globalThis as { ResizeObserver?: unknown }).ResizeObserver = original;
    }
    expect(disconnect).toHaveBeenCalled();
  });

  it('cleans up an externally detached overlay', () => {
    collapsedItems();

    trigger().click();
    fixture.detectChanges();
    const component = fixture.debugElement.query(By.directive(BreadcrumbComponent))
      .componentInstance as unknown as { overlayRef: { detach(): void } | null };
    component.overlayRef?.detach();
    fixture.detectChanges();

    expect(document.body.querySelector('[role="menu"]')).toBeNull();
  });

  it('ignores re-entrant close requests while closing', () => {
    collapsedItems();

    trigger().click();
    fixture.detectChanges();
    const component = fixture.debugElement.query(By.directive(BreadcrumbComponent))
      .componentInstance as unknown as {
      closing: boolean;
      closeOverflow(): void;
      overflowOpen(): boolean;
    };
    component.closing = true;
    component.closeOverflow();
    component.closing = false;

    // Guard short-circuits: the menu is still open because closeOverflow returned early.
    expect(component.overflowOpen()).toBe(true);
  });
});
