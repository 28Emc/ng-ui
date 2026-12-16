import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  TemplateRef,
  ViewContainerRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { LucideSearch, LucideX, type LucideIcon } from '@lucide/angular';
import { ChipComponent } from '../chip/chip.component';
import { KbdComponent } from '../kbd/kbd.component';
import { LocaleService } from '../locale/locale.service';
import { UiIconComponent, type UiIconName } from '../icon/ui-icon.component';
import { uid } from '../utils/uid';
import { cn } from '../utils/cn';
import { rankCommands, type UiCommandPaletteCommand } from './command-palette.utils';
export type { UiCommandPaletteCommand } from './command-palette.utils';

interface IndexedCommand {
  command: UiCommandPaletteCommand;
  index: number;
}

interface CommandGroup {
  label: string;
  entries: IndexedCommand[];
}

function commandModifierLabel(): string {
  if (
    typeof navigator !== 'undefined' &&
    /Macintosh|Mac OS|iPhone|iPad/.test(navigator.userAgent)
  ) {
    return '⌘';
  }
  return 'Ctrl';
}

@Component({
  selector: 'ui-command-palette',
  standalone: true,
  imports: [CdkTrapFocus, ChipComponent, KbdComponent, LucideSearch, LucideX, UiIconComponent],
  template: `
    <ng-template #panel>
      <div
        role="dialog"
        aria-modal="true"
        cdkTrapFocus
        tabindex="-1"
        [attr.aria-labelledby]="titleId"
        class="flex max-h-[80vh] flex-col overflow-hidden rounded-2xl border border-default bg-surface text-fg shadow-pop animate-scale-in"
      >
        <h2 [id]="titleId" class="sr-only">{{ locale.translate('commandPaletteTitle') }}</h2>
        <div class="flex items-center gap-3 border-b border-default px-4 py-4">
          <svg lucideSearch [size]="20" [strokeWidth]="1.8" class="shrink-0 text-muted" />
          <input
            #searchInput
            [id]="searchId"
            type="search"
            role="combobox"
            autocomplete="off"
            aria-autocomplete="list"
            [attr.aria-label]="locale.translate('commandPaletteSearch')"
            [attr.aria-controls]="listboxId"
            [attr.aria-expanded]="true"
            [attr.aria-activedescendant]="activeDescendant()"
            [placeholder]="locale.translate('commandPalettePlaceholder')"
            [value]="query()"
            (input)="onSearchInput($event)"
            (keydown)="onSearchKeydown($event)"
            class="min-w-0 flex-1 bg-transparent text-base text-fg placeholder:text-muted focus-visible:outline-none"
          />
          <ui-kbd [label]="modifierLabel" [key]="modifierKey" />
          <ui-kbd label="K" key="K" />
          <button
            type="button"
            [attr.aria-label]="locale.translate('close')"
            (click)="close()"
            class="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
          >
            <svg lucideX [size]="16" [strokeWidth]="2" aria-hidden="true" />
          </button>
        </div>

        @if (filteredCommands().length === 0) {
          <p role="status" class="px-5 py-10 text-center text-sm text-muted">
            {{ locale.translate('commandPaletteNoResults') }}
          </p>
        } @else {
          <div
            [id]="listboxId"
            role="listbox"
            [attr.aria-label]="locale.translate('commandPaletteResults')"
            class="overflow-y-auto overscroll-contain p-2"
          >
            @for (group of groupedCommands(); track group.label) {
              <div
                role="group"
                [attr.aria-label]="group.label || locale.translate('commandPaletteOther')"
                class="py-1"
              >
                @if (group.label) {
                  <div class="px-2 pb-1.5 pt-1">
                    <ui-chip [label]="group.label" variant="default" />
                  </div>
                }
                @for (entry of group.entries; track entry.command.id) {
                  <button
                    type="button"
                    role="option"
                    tabindex="-1"
                    [id]="optionId(entry.index)"
                    [attr.aria-selected]="activeIndex() === entry.index"
                    [attr.aria-disabled]="entry.command.disabled ? 'true' : null"
                    [disabled]="entry.command.disabled ?? false"
                    [class]="optionClasses(entry.index, entry.command.disabled ?? false)"
                    (mouseenter)="activeIndex.set(entry.index)"
                    (click)="selectCommand(entry.command)"
                  >
                    <span
                      class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-muted"
                      aria-hidden="true"
                    >
                      @if (entry.command.icon) {
                        <ui-icon
                          [name]="iconName(entry.command.icon)"
                          [icon]="iconComponent(entry.command.icon)"
                          [size]="17"
                          [strokeWidth]="1.8"
                        />
                      } @else {
                        <span class="text-sm font-semibold">{{
                          entry.command.label.charAt(0)
                        }}</span>
                      }
                    </span>
                    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span class="truncate font-medium">{{ entry.command.label }}</span>
                      @if (entry.command.description) {
                        <span class="truncate text-xs text-muted">{{
                          entry.command.description
                        }}</span>
                      }
                    </span>
                    @if (entry.command.shortcut) {
                      <span class="flex shrink-0 items-center gap-1">
                        @for (part of shortcutParts(entry.command.shortcut); track part.label) {
                          <ui-kbd [label]="part.label" [key]="part.key" />
                        }
                      </span>
                    }
                  </button>
                }
              </div>
            }
          </div>
        }

        <div
          class="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-default px-4 py-3 text-xs text-muted"
        >
          <span class="inline-flex items-center gap-1.5">
            <ui-kbd label="↑" key="ArrowUp" />
            <ui-kbd label="↓" key="ArrowDown" />
            {{ locale.translate('commandPaletteNavigate') }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <ui-kbd label="Enter" key="Enter" />
            {{ locale.translate('commandPaletteSelect') }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <ui-kbd label="Esc" key="Escape" />
            {{ locale.translate('close') }}
          </span>
        </div>
      </div>
    </ng-template>
  `,
})
export class CommandPaletteComponent {
  readonly commands = input<UiCommandPaletteCommand[]>([]);
  readonly open = model(false);
  readonly commandSelected = output<UiCommandPaletteCommand>();
  readonly locale = inject(LocaleService);

  protected readonly query = signal('');
  protected readonly activeIndex = signal(-1);
  protected readonly modifierLabel = commandModifierLabel();
  protected readonly modifierKey = this.modifierLabel === '⌘' ? 'Meta' : 'Control';

  private readonly componentId = uid('ui-command-palette');
  protected readonly titleId = `${this.componentId}-title`;
  protected readonly searchId = `${this.componentId}-search`;
  protected readonly listboxId = `${this.componentId}-listbox`;

  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly panelTemplate = viewChild.required<TemplateRef<unknown>>('panel');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly destroyRef = inject(DestroyRef);
  private overlayRef: OverlayRef | null = null;
  private previouslyFocused: HTMLElement | null = null;

  protected readonly filteredCommands = computed(() => {
    const commands = this.commands() ?? [];
    const query = this.query().trim();
    return rankCommands(commands, query);
  });

  protected readonly groupedCommands = computed<CommandGroup[]>(() => {
    const groups = new Map<string, IndexedCommand[]>();
    this.filteredCommands().forEach((command, index) => {
      const label = command.group ?? '';
      const entries = groups.get(label) ?? [];
      entries.push({ command, index });
      groups.set(label, entries);
    });
    return Array.from(groups, ([label, entries]) => ({ label, entries }));
  });

  protected readonly activeDescendant = computed(() => {
    const command = this.filteredCommands()[this.activeIndex()];
    return command && !command.disabled ? this.optionId(this.activeIndex()) : null;
  });

  private readonly openEffect = effect(() => {
    if (this.open()) {
      this.attach();
    } else {
      this.detach();
    }
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.detach());
  }

  @HostListener('document:keydown', ['$event'])
  protected onDocumentKeydown(event: KeyboardEvent): void {
    if (
      event.repeat ||
      event.altKey ||
      event.shiftKey ||
      !(event.ctrlKey || event.metaKey) ||
      event.key.toLowerCase() !== 'k'
    ) {
      return;
    }

    const target = event.target as HTMLElement | null;
    const isInsidePalette = !!target && !!this.overlayRef?.overlayElement.contains(target);
    if (!this.open() && this.isEditableTarget(target)) return;
    if (this.open() && this.isEditableTarget(target) && !isInsidePalette) return;

    event.preventDefault();
    this.open.update((isOpen) => !isOpen);
  }

  protected onSearchInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(this.firstEnabledIndex());
  }

  protected onSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.moveActive(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.moveActive(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const command = this.filteredCommands()[this.activeIndex()];
      if (command) this.selectCommand(command);
    }
  }

  protected selectCommand(command: UiCommandPaletteCommand): void {
    if (command.disabled) return;
    this.close();
    this.commandSelected.emit(command);
  }

  protected close(): void {
    if (this.open()) {
      this.open.set(false);
    } else {
      this.detach();
    }
  }

  protected optionId(index: number): string {
    return `${this.componentId}-option-${index}`;
  }

  protected optionClasses(index: number, disabled: boolean): string {
    return cn(
      'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-fg transition-colors',
      index === this.activeIndex() && 'bg-surface-2',
      disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-surface-2',
    );
  }

  protected shortcutParts(shortcut: string): Array<{ label: string; key: string }> {
    return shortcut.split('+').map((part) => {
      const label = part.trim();
      const normalized = label.toLowerCase();
      const key =
        normalized === 'ctrl'
          ? 'Control'
          : normalized === 'cmd' || label === '⌘'
            ? 'Meta'
            : normalized === 'alt' || normalized === 'option'
              ? 'Alt'
              : normalized === 'shift'
                ? 'Shift'
                : label;
      return { label, key };
    });
  }

  protected iconName(icon: UiCommandPaletteCommand['icon']): UiIconName | '' {
    return typeof icon === 'string' ? icon : '';
  }

  protected iconComponent(icon: UiCommandPaletteCommand['icon']): LucideIcon | null {
    return typeof icon === 'string' || !icon ? null : icon;
  }

  private attach(): void {
    if (this.overlayRef) return;

    this.previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.query.set('');
    this.activeIndex.set(this.firstEnabledIndex());
    this.overlayRef = this.overlay.create({
      positionStrategy: this.overlay.position().global().centerHorizontally().centerVertically(),
      hasBackdrop: true,
      backdropClass: ['bg-black/45', 'backdrop-blur-sm'],
      scrollStrategy: this.overlay.scrollStrategies.block(),
      width: 'min(calc(100vw - 2rem), 42rem)',
    });
    this.overlayRef.backdropClick().subscribe(() => this.close());
    this.overlayRef.keydownEvents().subscribe((event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.close();
      }
    });
    this.overlayRef.attach(new TemplatePortal(this.panelTemplate(), this.viewContainerRef));
    queueMicrotask(() => this.searchInput()?.nativeElement.focus());
  }

  private detach(): void {
    const ref = this.overlayRef;
    this.overlayRef = null;
    if (ref) {
      ref.detach();
      ref.dispose();
    }
    this.query.set('');
    this.activeIndex.set(-1);
    const previouslyFocused = this.previouslyFocused;
    this.previouslyFocused = null;
    if (previouslyFocused?.isConnected) previouslyFocused.focus();
  }

  private moveActive(direction: 1 | -1): void {
    const enabled = this.filteredCommands()
      .map((command, index) => (command.disabled ? -1 : index))
      .filter((index) => index >= 0);
    if (enabled.length === 0) return;

    const current = enabled.indexOf(this.activeIndex());
    const position = current < 0 ? (direction > 0 ? -1 : 0) : current;
    const next = (position + direction + enabled.length) % enabled.length;
    this.activeIndex.set(enabled[next]);
  }

  private firstEnabledIndex(): number {
    return this.filteredCommands().findIndex((command) => !command.disabled);
  }

  private isEditableTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    return (
      target.isContentEditable ||
      target.matches('input, textarea, select, [contenteditable="true"], [role="textbox"]')
    );
  }
}
