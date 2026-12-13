import { Component, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LucidePencil } from '@lucide/angular';
import { ContextMenuComponent, type UiContextMenuItem } from './context-menu.component';

@Component({
  selector: 'ctx-host',
  standalone: true,
  imports: [ContextMenuComponent],
  template: `
    <ui-context-menu [items]="items()" (itemSelected)="onItemSelected($event)">
      <div class="p-4">Zona del menú</div>
    </ui-context-menu>
  `,
})
class CtxHost {
  readonly items = signal<UiContextMenuItem[]>([
    { id: 'rename', label: 'Renombrar', shortcut: 'F2' },
    { id: 'copy', label: 'Copiar', icon: 'file-text', shortcut: 'Ctrl+C' },
    { id: 'sep', separator: true },
    { id: 'delete', label: 'Eliminar', danger: true, disabled: true },
  ]);
  readonly selected: UiContextMenuItem[] = [];

  onItemSelected(item: UiContextMenuItem): void {
    this.selected.push(item);
  }
}

describe('ContextMenuComponent', () => {
  let fixture: ComponentFixture<CtxHost>;
  let host: CtxHost;
  let ctx: ContextMenuComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CtxHost] }).compileComponents();
    fixture = TestBed.createComponent(CtxHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    ctx = fixture.debugElement.query(By.directive(ContextMenuComponent))
      .componentInstance as ContextMenuComponent;
  });

  function openViaKey(key: string, shiftKey = false): void {
    trigger().dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey }));
    fixture.detectChanges();
  }

  function trigger(): HTMLElement {
    return fixture.nativeElement.querySelector('[data-ctx-trigger]') as HTMLElement;
  }

  function panel(): HTMLElement | null {
    return document.querySelector('.cdk-overlay-container [data-ctx-panel]') as HTMLElement | null;
  }

  function pane(): HTMLElement | null {
    return document.querySelector('.cdk-overlay-pane') as HTMLElement | null;
  }

  function menuItems(): HTMLButtonElement[] {
    const p = panel();
    if (!p) return [];
    return Array.from(p.querySelectorAll('[role="menuitem"]')) as HTMLButtonElement[];
  }

  function open(x = 100, y = 200): void {
    trigger().dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, clientX: x, clientY: y }),
    );
    fixture.detectChanges();
  }

  it('shows no panel by default', () => {
    expect(panel()).toBeNull();
  });

  it('opens the panel with the items on contextmenu', () => {
    open();

    expect(panel()).not.toBeNull();
    expect(menuItems().map((b) => b.textContent?.trim())).toEqual([
      'RenombrarF2',
      'CopiarCtrl+C',
      'Eliminar',
    ]);
  });

  it('positions the panel at the pointer coordinates', () => {
    open(150, 250);

    expect(pane()!.style.marginLeft).toBe('150px');
    expect(pane()!.style.marginTop).toBe('250px');
  });

  it('emits itemSelected and closes the panel on item click', () => {
    open();
    menuItems()[0].click();
    fixture.detectChanges();

    expect(host.selected.map((i) => i.id)).toEqual(['rename']);
    expect(panel()).toBeNull();
  });

  it('does not emit for disabled items', () => {
    open();
    expect(menuItems()[1].disabled).toBe(false);
    const disabled = panel()!.querySelector(
      '[role="menuitem"][aria-disabled="true"]',
    ) as HTMLButtonElement;
    disabled.click();
    fixture.detectChanges();

    expect(host.selected).toEqual([]);
    expect(panel()).not.toBeNull();
  });

  it('renders separators and role menu', () => {
    open();

    const separator = panel()!.querySelector('[role="separator"]');
    expect(separator).not.toBeNull();
    expect(separator!.getAttribute('aria-orientation')).toBe('horizontal');
    expect(panel()!.getAttribute('role')).toBe('menu');
  });

  it('renders the item icon', () => {
    open();

    expect(panel()!.querySelector('[data-ctx-icon] svg')).not.toBeNull();
  });

  it('renders a Lucide icon component without falling back to UI_ICON_MAP', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    host.items.set([{ id: 'rename', label: 'Renombrar', icon: LucidePencil }]);
    fixture.detectChanges();
    open();

    expect(panel()!.querySelector('[data-ctx-icon] svg')).not.toBeNull();
    expect(warn.mock.calls.map((call) => String(call[0])).join('\n')).not.toContain('UI_ICON_MAP');
    warn.mockRestore();
  });

  it('closes on Escape', () => {
    open();
    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(panel()).toBeNull();
  });

  it('closes when clicking outside', () => {
    open();
    document.body.click();
    fixture.detectChanges();

    expect(panel()).toBeNull();
  });

  it('opens on ArrowDown from the trigger and navigates with the keyboard', () => {
    trigger().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();

    expect(panel()).not.toBeNull();
    expect(document.activeElement).toBe(menuItems()[0]);
  });

  it('activates the focused item with Enter', () => {
    open();
    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(host.selected.map((i) => i.id)).toEqual(['copy']);
    expect(panel()).toBeNull();
  });

  it('opens the panel from the trigger for every supported key and ignores others', () => {
    for (const key of ['ArrowDown', 'ArrowUp', 'Enter', ' ', 'ContextMenu']) {
      openViaKey(key);
      expect(panel()).not.toBeNull();
      panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();
      expect(panel()).toBeNull();
    }

    openViaKey('F10', true);
    expect(panel()).not.toBeNull();

    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    openViaKey('a');
    expect(panel()).toBeNull();
  });

  it('navigates the menu with ArrowUp, Home and End', () => {
    open();
    const items = menuItems().filter((b) => !b.disabled);
    expect(document.activeElement).toBe(items[0]);

    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    expect(document.activeElement).toBe(items[items.length - 1]);

    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    expect(document.activeElement).toBe(items[0]);

    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    expect(document.activeElement).toBe(items[items.length - 1]);

    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    expect(document.activeElement).toBe(items[0]);
  });

  it('does nothing on Enter when no menu item is focused', () => {
    open();
    (document.activeElement as HTMLElement).blur();
    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(host.selected).toEqual([]);
    expect(panel()).not.toBeNull();
  });

  it('returns early on keydown when there are no enabled items', () => {
    host.items.set([{ id: 'only', label: 'Solo', disabled: true }]);
    fixture.detectChanges();
    open();

    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();

    expect(panel()).not.toBeNull();
    expect(host.selected).toEqual([]);
  });

  it('ignores click events dispatched on a disabled item', () => {
    open();
    const disabled = panel()!.querySelector(
      '[role="menuitem"][aria-disabled="true"]',
    ) as HTMLButtonElement;
    disabled.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(host.selected).toEqual([]);
  });

  it('ignores a second contextmenu while the panel is already open', () => {
    open();
    trigger().dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }),
    );
    fixture.detectChanges();

    expect(document.querySelectorAll('[data-ctx-panel]').length).toBe(1);
  });

  it('closes the panel on right click outside when already open', () => {
    open();
    document.body.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, clientX: 100, clientY: 100 }),
    );
    fixture.detectChanges();

    expect(panel()).toBeNull();
  });

  it('opens a new panel after closing the previous one with right click', () => {
    open(100, 200);
    fixture.detectChanges();

    // Close with right click outside
    document.body.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, clientX: 300, clientY: 400 }),
    );
    fixture.detectChanges();

    // Now open again with right click
    trigger().dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, clientX: 300, clientY: 400 }),
    );
    fixture.detectChanges();

    expect(panel()).not.toBeNull();
    const pane = document.querySelector('.cdk-overlay-pane') as HTMLElement;
    expect(pane).not.toBeNull();
    expect(pane.style.marginLeft).toBe('300px');
    expect(pane.style.marginTop).toBe('400px');
  });

  it('does nothing when the document is clicked while the panel is closed', () => {
    document.body.click();
    fixture.detectChanges();

    expect(panel()).toBeNull();
  });

  it('keeps the panel open when the trigger itself is clicked', () => {
    open();
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(panel()).not.toBeNull();
  });

  it('closes through the document listener for outside targets', () => {
    open();
    (ctx as unknown as { onDocumentClick(event: MouseEvent): void }).onDocumentClick(
      new MouseEvent('click'),
    );
    fixture.detectChanges();

    expect(panel()).toBeNull();
  });

  it('closes when Escape is handled by the overlay keydown events', () => {
    open();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(panel()).toBeNull();
  });

  it('clamps the panel into the viewport when opened near the edge', async () => {
    const rect = {
      width: 100,
      height: 100,
      top: 0,
      left: 0,
      right: 100,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect;
    const rectSpy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(rect);

    open(5000, 5000);
    await new Promise<void>((resolve) => setTimeout(resolve, 0));

    expect(pane()!.style.marginLeft).toBe('916px');
    expect(pane()!.style.marginTop).toBe('660px');
    rectSpy.mockRestore();
  });

  it('keeps the coordinates when the panel already fits in the viewport', async () => {
    const rect = {
      width: 100,
      height: 100,
      top: 0,
      left: 0,
      right: 100,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect;
    const rectSpy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(rect);

    open(50, 60);
    await new Promise<void>((resolve) => setTimeout(resolve, 0));

    expect(pane()!.style.marginLeft).toBe('50px');
    expect(pane()!.style.marginTop).toBe('60px');
    rectSpy.mockRestore();
  });
});
