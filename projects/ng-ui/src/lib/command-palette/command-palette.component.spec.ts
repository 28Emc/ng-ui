import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { OverlayContainer } from '@angular/cdk/overlay';
import { CommandPaletteComponent, UiCommandPaletteCommand } from './command-palette.component';

const COMMANDS: UiCommandPaletteCommand[] = [
  {
    id: 'profile-settings',
    label: 'Configuración del perfil',
    description: 'Cambiar datos del perfil',
    group: 'Cuenta',
    keywords: ['profile', 'account'],
    shortcut: 'Ctrl+,',
  },
  {
    id: 'new-document',
    label: 'Crear documento',
    description: 'Abrir un documento nuevo',
    group: 'Archivo',
    keywords: ['new', 'file'],
  },
  {
    id: 'fuzzy-profile-settings',
    label: 'Abrir preferencias',
    keywords: ['c o n f i g u r a c i o n'],
  },
  {
    id: 'disabled-command',
    label: 'Acción deshabilitada',
    disabled: true,
  },
];

@Component({
  selector: 'command-palette-host',
  standalone: true,
  imports: [CommandPaletteComponent],
  template: `
    <button id="origin">Origen de foco</button>
    <input id="outside" aria-label="Campo externo" />
    <ui-command-palette
      [commands]="commands()"
      [(open)]="open"
      (commandSelected)="selected.set($event)"
    />
  `,
})
class CommandPaletteHost {
  readonly commands = signal(COMMANDS);
  readonly open = signal(false);
  readonly selected = signal<UiCommandPaletteCommand | null>(null);
}

describe('CommandPaletteComponent', () => {
  let fixture: ComponentFixture<CommandPaletteHost>;
  let host: CommandPaletteHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommandPaletteHost],
      providers: [{ provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(CommandPaletteHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
  });

  function dialog(): HTMLElement | null {
    return document.querySelector('.cdk-overlay-container [role="dialog"]');
  }

  async function openPalette(target: HTMLElement = document.body): Promise<HTMLElement> {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    await fixture.whenStable();
    return dialog()!;
  }

  function search(query: string): void {
    const input = dialog()!.querySelector('input[role="combobox"]') as HTMLInputElement;
    input.value = query;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  }

  function keydown(key: string): void {
    dialog()!
      .querySelector('input[role="combobox"]')!
      .dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  it('opens from Ctrl+K, labels the dialog and focuses the search field', async () => {
    const panel = await openPalette();
    const input = panel.querySelector('input[role="combobox"]') as HTMLInputElement;

    expect(panel.getAttribute('aria-modal')).toBe('true');
    expect(panel.getAttribute('aria-labelledby')).toBeTruthy();
    expect(input.getAttribute('aria-label')).toBe('Buscar comandos');
    expect(document.activeElement).toBe(input);
  });

  it('toggles with Meta+K and ignores the shortcut in an outside editable field', async () => {
    const outsideInput = fixture.nativeElement.querySelector('#outside') as HTMLInputElement;
    outsideInput.focus();
    outsideInput.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect(dialog()).toBeNull();

    const panel = await openPalette();
    panel.querySelector('input[role="combobox"]')!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'k',
        metaKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    fixture.detectChanges();
    expect(dialog()).toBeNull();
  });

  it('matches accents insensitively and searches command metadata', async () => {
    await openPalette();
    search('configuracion');

    let options = dialog()!.querySelectorAll('[role="option"]');
    expect(options.length).toBe(2);
    expect(options[0].textContent).toContain('Configuración del perfil');
    expect(options[1].textContent).toContain('Abrir preferencias');

    search('account');
    options = dialog()!.querySelectorAll('[role="option"]');
    expect(options.length).toBe(1);
    expect(options[0].textContent).toContain('Configuración del perfil');
  });

  it('shows a localized empty state when no commands match', async () => {
    await openPalette();
    search('no existe');

    expect(dialog()!.textContent).toContain('No se encontraron comandos');
    expect(dialog()!.querySelector('[role="listbox"]')).toBeNull();
  });

  it('skips disabled results, selects with Enter and closes the dialog', async () => {
    await openPalette();
    keydown('ArrowDown');
    keydown('Enter');

    expect(host.selected()?.id).toBe('new-document');
    expect(dialog()).toBeNull();
    expect(host.open()).toBe(false);
  });

  it('wraps keyboard navigation without intercepting Home and End', async () => {
    await openPalette();
    keydown('ArrowUp');
    expect(dialog()!.querySelector('[aria-selected="true"]')?.textContent).toContain(
      'Abrir preferencias',
    );

    search('config');
    keydown('End');
    expect(dialog()!.querySelector('[aria-selected="true"]')?.textContent).toContain(
      'Configuración del perfil',
    );
  });

  it('closes on Escape and restores the previously focused element', async () => {
    const origin = fixture.nativeElement.querySelector('#origin') as HTMLButtonElement;
    origin.focus();
    await openPalette(origin);

    keydown('Escape');

    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(origin);
  });

  it('closes on backdrop click and supports programmatic open state', async () => {
    host.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(dialog()).toBeTruthy();

    document.querySelector<HTMLElement>('.cdk-overlay-backdrop')!.click();
    fixture.detectChanges();
    expect(dialog()).toBeNull();

    host.open.set(true);
    fixture.detectChanges();
    expect(dialog()).toBeTruthy();
    host.open.set(false);
    fixture.detectChanges();
    expect(dialog()).toBeNull();
  });

  it('disposes the overlay when the host is destroyed', async () => {
    await openPalette();
    expect(dialog()).toBeTruthy();

    fixture.destroy();

    expect(dialog()).toBeNull();
  });
});
