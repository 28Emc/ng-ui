import { Component, LOCALE_ID, input, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterLink, provideRouter } from '@angular/router';
import { SidebarComponent } from './sidebar.component';
import type { UiSidebarItem } from './sidebar-item';

const TEST_ITEMS: UiSidebarItem[] = [
  { key: 'inicio', label: 'Inicio', routerLink: ['/'] },
  {
    key: 'proyectos',
    label: 'Proyectos',
    children: [
      { key: 'activos', label: 'Activos', routerLink: ['/proyectos/activos'] },
      { key: 'archivo', label: 'Archivo', href: '/proyectos/archivo' },
    ],
  },
  { key: 'reportes', label: 'Reportes', onClick: () => undefined },
];

@Component({
  selector: 'sidebar-host',
  standalone: true,
  imports: [SidebarComponent],
  template: `
    <ui-sidebar
      [items]="items()"
      [activeKey]="activeKey()"
      (activeKeyChange)="activeKey.set($event)"
      [collapsed]="collapsed()"
      (collapsedChange)="collapsed.set($event)"
      [openKeys]="openKeys()"
      (openKeysChange)="openKeys.set($event)"
      [collapsible]="collapsible()"
      ariaLabel="Menú de prueba"
    />
  `,
})
class SidebarHost {
  readonly items = signal<UiSidebarItem[]>(TEST_ITEMS);
  readonly activeKey = signal<string | null>(null);
  readonly collapsed = signal(false);
  readonly openKeys = signal<string[]>([]);
  readonly collapsible = signal(true);
}

@Component({ selector: 'dummy-page', standalone: true, template: '' })
class DummyPage {}

@Component({ selector: 'test-icon', standalone: true, template: '<svg data-test-icon></svg>' })
class TestIconComponent {
  readonly size = input<number>();
  readonly strokeWidth = input<number>();
}

describe('SidebarComponent', () => {
  let fixture: ComponentFixture<SidebarHost>;
  let host: SidebarHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarHost],
      providers: [
        { provide: LOCALE_ID, useValue: 'es-PE' },
        provideRouter([{ path: '**', component: DummyPage }]),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(SidebarHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function rows(): HTMLElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('[data-sidebar-row]'),
    ) as HTMLElement[];
  }

  function row(key: string): HTMLElement {
    const found = rows().find((el) => el.dataset['key'] === key);
    expect(found).toBeTruthy();
    return found as HTMLElement;
  }

  it('renders the nav with the aria-label', () => {
    const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
    expect(nav).toBeTruthy();
    expect(nav.getAttribute('aria-label')).toBe('Menú de prueba');
  });

  it('renders a routerLink item as a link', () => {
    const link = fixture.debugElement.query(By.directive(RouterLink));
    expect(link).toBeTruthy();
    expect((link.nativeElement as HTMLElement).textContent?.trim()).toBe('Inicio');
  });

  it('renders an href child and sets the active key on click', () => {
    row('proyectos').click();
    fixture.detectChanges();
    const anchor = fixture.nativeElement.querySelector(
      'a[href="/proyectos/archivo"]',
    ) as HTMLAnchorElement;
    expect(anchor).toBeTruthy();
    anchor.click();
    fixture.detectChanges();
    expect(host.activeKey()).toBe('archivo');
  });

  it('renders a plain item as a button and calls onClick', () => {
    const spy = vi.fn();
    host.items.set([{ key: 'accion', label: 'Acción', onClick: spy }]);
    fixture.detectChanges();
    const button = rows()[0] as HTMLButtonElement;
    expect(button.tagName).toBe('BUTTON');
    expect(button.textContent?.trim()).toBe('Acción');
    button.click();
    expect(spy).toHaveBeenCalled();
  });

  it('toggles a parent submenu on click', () => {
    row('proyectos').click();
    fixture.detectChanges();
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('true');
    expect(row('activos')).toBeTruthy();
    row('proyectos').click();
    fixture.detectChanges();
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('false');
    expect(rows().find((el) => el.dataset['key'] === 'activos')).toBeUndefined();
  });

  it('auto-opens ancestors of the active item', () => {
    host.activeKey.set('archivo');
    fixture.detectChanges();
    expect(host.openKeys()).toContain('proyectos');
    expect(row('archivo')).toBeTruthy();
  });

  it('highlights the active item', () => {
    host.activeKey.set('inicio');
    fixture.detectChanges();
    expect(row('inicio').className).toContain('bg-brand-500/10');
    expect(host.openKeys()).toEqual([]);
  });

  it('renders a badge', () => {
    host.items.set([{ key: 'bandeja', label: 'Bandeja', badge: 3 }]);
    fixture.detectChanges();
    const spans = Array.from(
      fixture.nativeElement.querySelectorAll('[data-sidebar-row] span'),
    ) as HTMLElement[];
    const badge = spans[spans.length - 1];
    expect(badge.textContent?.trim()).toBe('3');
  });

  it('disables an item', () => {
    host.items.set([{ key: 'bloqueado', label: 'Bloqueado', href: '/bloqueado', disabled: true }]);
    fixture.detectChanges();
    const anchor = fixture.nativeElement.querySelector('a[href="/bloqueado"]') as HTMLAnchorElement;
    expect(anchor.getAttribute('aria-disabled')).toBe('true');
    const event = new MouseEvent('click', { cancelable: true });
    anchor.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('collapses the rail and hides labels, emitting the new collapsed value', () => {
    const toggle = fixture.nativeElement.querySelector(
      'button[aria-label="Colapsar barra lateral"]',
    ) as HTMLButtonElement;
    toggle.click();
    fixture.detectChanges();
    expect(host.collapsed()).toBe(true);
    const labels = Array.from(
      fixture.nativeElement.querySelectorAll('nav [data-sidebar-row] span.truncate'),
    ) as HTMLElement[];
    expect(labels.length).toBeGreaterThan(0);
    expect(labels.every((el) => el.classList.contains('hidden'))).toBe(true);
    expect(
      fixture.nativeElement.querySelector('button[aria-label="Expandir barra lateral"]'),
    ).toBeTruthy();
  });

  it('opens a flyout menu in collapsed mode and activates a child', () => {
    host.collapsed.set(true);
    fixture.detectChanges();
    row('proyectos').click();
    fixture.detectChanges();
    const menu = document.body.querySelector('[role="menu"]') as HTMLElement;
    expect(menu).toBeTruthy();
    const items = Array.from(menu.querySelectorAll('[role="menuitem"]')) as HTMLElement[];
    expect(items.map((el) => el.textContent?.trim())).toEqual(['Activos', 'Archivo']);
    items[0].click();
    fixture.detectChanges();
    expect(host.activeKey()).toBe('activos');
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
  });

  it('moves focus with arrow keys (roving tabindex)', () => {
    const first = row('inicio');
    first.focus();
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect((document.activeElement as HTMLElement | null)?.dataset['key']).toBe('proyectos');

    const proj = row('proyectos');
    proj.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect((document.activeElement as HTMLElement | null)?.dataset['key']).toBe('inicio');

    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    (document.activeElement as HTMLElement | null)?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect((document.activeElement as HTMLElement | null)?.dataset['key']).toBe('inicio');
  });

  it('closes flyout menu on Escape and outside click in collapsed mode', () => {
    host.collapsed.set(true);
    fixture.detectChanges();
    row('proyectos').click();
    fixture.detectChanges();
    const menu = document.body.querySelector('[role="menu"]') as HTMLElement;
    expect(menu).toBeTruthy();

    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();

    row('proyectos').click();
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeTruthy();
    document.body.click();
    fixture.detectChanges();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
  });

  function flyoutMenu(): HTMLElement | null {
    return document.body.querySelector('[role="menu"]');
  }

  function key(keyName: string, target: HTMLElement): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      key: keyName,
      bubbles: true,
      cancelable: true,
    });
    target.dispatchEvent(event);
    return event;
  }

  it('renders the configured icon component for an item', () => {
    host.items.set([{ key: 'con-icono', label: 'Icono', icon: TestIconComponent }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-test-icon]')).toBeTruthy();
  });

  it('omits the flyout header when the parent label is empty', () => {
    host.collapsed.set(true);
    host.items.set([{ key: 'vacio', label: '', children: [{ key: 'v1', label: 'Uno' }] }]);
    fixture.detectChanges();

    row('vacio').click();
    fixture.detectChanges();
    const menu = flyoutMenu();
    expect(menu).toBeTruthy();
    expect((menu as HTMLElement).querySelector('p')).toBeNull();
    expect((menu as HTMLElement).querySelector('[data-key="v1"]')).toBeTruthy();

    (menu as HTMLElement).querySelector<HTMLElement>('[data-key="v1"]')?.click();
    fixture.detectChanges();
    expect(flyoutMenu()).toBeNull();
  });

  it('hides badges when collapsed and shows them inside the flyout', () => {
    host.items.set([
      { key: 'grupo', label: 'Grupo', children: [{ key: 'c1', label: 'Hijo', badge: '9' }] },
      { key: 'bandeja', label: 'Bandeja', badge: 3 },
    ]);
    fixture.detectChanges();

    host.collapsed.set(true);
    fixture.detectChanges();
    const collapsedSpans = Array.from(row('bandeja').querySelectorAll('span')) as HTMLElement[];
    const collapsedBadge = collapsedSpans[collapsedSpans.length - 1];
    expect(collapsedBadge.textContent?.trim()).toBe('3');
    expect(collapsedBadge.classList.contains('hidden')).toBe(true);

    row('grupo').click();
    fixture.detectChanges();
    const menu = flyoutMenu() as HTMLElement;
    expect(menu).toBeTruthy();
    const flyoutRow = menu.querySelector('[data-key="c1"]') as HTMLElement;
    const flyoutSpans = Array.from(flyoutRow.querySelectorAll('span')) as HTMLElement[];
    const flyoutBadge = flyoutSpans[flyoutSpans.length - 1];
    expect(flyoutBadge.textContent?.trim()).toBe('9');
    expect(flyoutBadge.classList.contains('hidden')).toBe(false);

    key('Escape', menu);
    fixture.detectChanges();
    expect(flyoutMenu()).toBeNull();
  });

  it('ignores clicks on a disabled parent item', () => {
    host.items.set([
      { key: 'off', label: 'Off', disabled: true, children: [{ key: 'off-c', label: 'C' }] },
    ]);
    fixture.detectChanges();

    row('off').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(row('off').getAttribute('aria-expanded')).toBe('false');
    expect(host.openKeys()).toEqual([]);
    expect(rows().some((el) => el.dataset['key'] === 'off-c')).toBe(false);
  });

  it('ignores clicks on a disabled leaf button', () => {
    const spy = vi.fn();
    host.items.set([{ key: 'btn-off', label: 'Off', disabled: true, onClick: spy }]);
    fixture.detectChanges();

    const button = row('btn-off') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(spy).not.toHaveBeenCalled();
    expect(host.activeKey()).toBeNull();
  });

  it('toggles a parent with the Space key and prevents default', () => {
    const event = key(' ', row('proyectos'));
    fixture.detectChanges();
    expect(event.defaultPrevented).toBe(true);
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('true');
  });

  it('navigates groups with ArrowRight in expanded mode', () => {
    const openEvent = key('ArrowRight', row('proyectos'));
    fixture.detectChanges();
    expect(openEvent.defaultPrevented).toBe(true);
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('true');

    const again = key('ArrowRight', row('proyectos'));
    fixture.detectChanges();
    expect(again.defaultPrevented).toBe(true);
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('true');

    const leafEvent = key('ArrowRight', row('inicio'));
    fixture.detectChanges();
    expect(leafEvent.defaultPrevented).toBe(false);
  });

  it('focuses the first child when a group is opened with ArrowRight', () => {
    // Render the children, then reset the open state without refreshing the view so the
    // child rows are still in the DOM when the keyboard handler runs.
    host.openKeys.set(['proyectos']);
    fixture.detectChanges();
    const debugElement = fixture.debugElement.query(By.directive(SidebarComponent));
    const sidebar = debugElement.componentInstance as SidebarComponent;
    sidebar.openKeys.set([]);

    const event = key('ArrowRight', row('proyectos'));
    fixture.detectChanges();
    expect(event.defaultPrevented).toBe(true);
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('true');
    expect((document.activeElement as HTMLElement).dataset['key']).toBe('activos');
  });

  it('breaks on ArrowRight for an empty children array', () => {
    host.items.set([{ key: 'vacio-grupo', label: 'Vacío', children: [] }]);
    fixture.detectChanges();

    const event = key('ArrowRight', row('vacio-grupo'));
    fixture.detectChanges();
    expect(event.defaultPrevented).toBe(false);
  });

  it('collapses open groups with ArrowLeft in expanded mode', () => {
    const closedEvent = key('ArrowLeft', row('proyectos'));
    fixture.detectChanges();
    expect(closedEvent.defaultPrevented).toBe(false);
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('false');

    row('proyectos').click();
    fixture.detectChanges();
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('true');

    const openEvent = key('ArrowLeft', row('proyectos'));
    fixture.detectChanges();
    expect(openEvent.defaultPrevented).toBe(true);
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('false');
  });

  it('opens the flyout with ArrowRight when collapsed and closes it with ArrowLeft', () => {
    host.collapsed.set(true);
    fixture.detectChanges();

    const rightEvent = key('ArrowRight', row('proyectos'));
    fixture.detectChanges();
    expect(rightEvent.defaultPrevented).toBe(true);
    expect(flyoutMenu()).toBeTruthy();
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('true');

    const leftEvent = key('ArrowLeft', row('proyectos'));
    fixture.detectChanges();
    expect(leftEvent.defaultPrevented).toBe(true);
    expect(flyoutMenu()).toBeNull();
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('false');
  });

  it('focuses the first flyout item and closes the flyout with ArrowLeft inside it', () => {
    host.collapsed.set(true);
    fixture.detectChanges();
    row('proyectos').click();
    fixture.detectChanges();

    const menu = flyoutMenu() as HTMLElement;
    expect(menu).toBeTruthy();
    const first = menu.querySelector('[data-key="activos"]') as HTMLElement;
    first.focus();
    fixture.detectChanges();
    expect((document.activeElement as HTMLElement).dataset['key']).toBe('activos');

    const leftEvent = key('ArrowLeft', first);
    fixture.detectChanges();
    expect(leftEvent.defaultPrevented).toBe(true);
    expect(flyoutMenu()).toBeNull();
  });

  it('closes the flyout when its anchor is activated again', () => {
    host.collapsed.set(true);
    fixture.detectChanges();

    row('proyectos').click();
    fixture.detectChanges();
    expect(flyoutMenu()).toBeTruthy();

    row('proyectos').click();
    fixture.detectChanges();
    expect(flyoutMenu()).toBeNull();
  });

  it('falls back to the first item for roving focus when the active key is missing', () => {
    host.activeKey.set('inexistente');
    fixture.detectChanges();
    expect(row('inicio').getAttribute('tabindex')).toBe('0');
    expect(row('reportes').getAttribute('tabindex')).toBe('-1');
  });

  it('supports focus and keyboard navigation on href items', () => {
    row('proyectos').click();
    fixture.detectChanges();
    const anchor = fixture.nativeElement.querySelector(
      'a[href="/proyectos/archivo"]',
    ) as HTMLElement;
    anchor.focus();
    fixture.detectChanges();

    const downEvent = key('ArrowDown', anchor);
    fixture.detectChanges();
    expect(downEvent.defaultPrevented).toBe(true);
    expect((document.activeElement as HTMLElement).dataset['key']).toBe('reportes');
  });

  it('exposes menu semantics for collapsed parents', () => {
    host.collapsed.set(true);
    fixture.detectChanges();
    expect(row('proyectos').getAttribute('aria-haspopup')).toBe('menu');

    row('proyectos').click();
    fixture.detectChanges();
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('true');

    document.body.click();
    fixture.detectChanges();
    expect(row('proyectos').getAttribute('aria-expanded')).toBe('false');
  });
});
