import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  TemplateRef,
  ViewContainerRef,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { filter } from 'rxjs';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideCheck, LucideChevronDown } from '@lucide/angular';
import { cn } from '../utils/cn';
import { uid } from '../utils/uid';
import { FIELD_CLASSES, FIELD_INVALID_CLASSES } from './field-base';
import { FIELD_CONTEXT } from './field-context.token';

export type SelectOption = string | { label: string; value: string; disabled?: boolean };

export interface NormalizedSelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

@Component({
  selector: 'ui-select',
  standalone: true,
  imports: [LucideCheck, LucideChevronDown],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
  template: `
    <div class="relative">
      <button
        #triggerEl
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        [attr.id]="id() || null"
        [attr.name]="name() || null"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-expanded]="isOpen()"
        [attr.aria-controls]="listboxId"
        [attr.aria-activedescendant]="activeDescendant()"
        [attr.aria-invalid]="invalid() || null"
        [attr.aria-required]="ariaRequired() || null"
        [attr.aria-describedby]="describedBy() || null"
        [disabled]="disabled() || formDisabled()"
        [class]="triggerClasses()"
        (click)="toggle()"
        (keydown)="onTriggerKeydown($event)"
        (blur)="onBlur()"
      >
        <span class="min-w-0 flex-1 truncate text-left" [class.text-muted]="!selectedOption()">
          {{ selectedOption()?.label || placeholder() || '' }}
        </span>
        <svg lucideChevronDown [size]="16" [strokeWidth]="2" [class]="chevronClasses()" />
      </button>

      <div #projectedHost class="hidden" aria-hidden="true">
        <ng-content />
      </div>
    </div>

    <ng-template #panel>
      <ul [id]="listboxId" role="listbox" [class]="listboxClasses()">
        @if (resolvedOptions().length === 0) {
          <li class="px-3 py-2 text-sm text-muted">Sin opciones</li>
        } @else {
          @for (opt of resolvedOptions(); track opt.value; let i = $index) {
            <li
              [id]="optionId(i)"
              role="option"
              [attr.aria-selected]="opt.value === value() ? 'true' : 'false'"
              [attr.aria-disabled]="opt.disabled ? 'true' : null"
              [class]="optionClasses(i)"
              (mousedown)="$event.preventDefault()"
              (mouseenter)="activeIndex.set(i)"
            >
              <span class="min-w-0 flex-1 truncate">{{ opt.label }}</span>
              @if (opt.value === value()) {
                <svg
                  lucideCheck
                  [size]="15"
                  [strokeWidth]="2.5"
                  class="shrink-0 text-brand-600 dark:text-brand-400"
                />
              }
            </li>
          }
        }
      </ul>
    </ng-template>
  `,
})
export class SelectComponent implements ControlValueAccessor, AfterViewInit {
  readonly value = model<string>('');
  readonly options = input<SelectOption[]>([]);
  readonly placeholder = input('');
  readonly id = input<string>();
  readonly name = input<string>();
  readonly ariaLabel = input<string>();
  readonly autocomplete = input<string>();
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly isOpen = signal(false);
  protected readonly activeIndex = signal(-1);
  protected readonly formDisabled = signal(false);
  protected readonly listboxId = uid('ui-select');

  protected readonly field = inject(FIELD_CONTEXT);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);

  private readonly triggerEl = viewChild.required<ElementRef<HTMLButtonElement>>('triggerEl');
  private readonly projectedHost = viewChild.required<ElementRef<HTMLElement>>('projectedHost');
  private readonly panelTemplate = viewChild.required<TemplateRef<unknown>>('panel');

  private readonly projectedOptions = signal<NormalizedSelectOption[]>([]);
  private observer: MutationObserver | null = null;
  private overlayRef: OverlayRef | null = null;
  private closing = false;
  private _onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  private readonly onPanelClick = (event: MouseEvent): void => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (!target) return;
    const index = Number(target.id.split('-option-')[1]);
    const opt = this.resolvedOptions()[index];
    if (opt) {
      this.selectOption(opt);
    }
  };

  protected readonly resolvedOptions = computed<NormalizedSelectOption[]>(() => {
    const explicit = this.options();
    if (explicit.length > 0) {
      return explicit.map((opt) => (typeof opt === 'string' ? { label: opt, value: opt } : opt));
    }
    return this.projectedOptions();
  });

  protected readonly selectedOption = computed<NormalizedSelectOption | null>(() => {
    const val = this.value();
    if (!val) return null;
    return this.resolvedOptions().find((opt) => opt.value === val) ?? null;
  });

  protected readonly describedBy = computed(() => {
    const ids = [this.field.errorId(), this.field.hintId()].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  });
  protected readonly ariaRequired = computed(() => this.field.required() || null);

  protected readonly activeDescendant = computed(() =>
    this.isOpen() && this.activeIndex() >= 0 ? this.optionId(this.activeIndex()) : null,
  );

  protected readonly triggerClasses = computed(() =>
    cn(
      FIELD_CLASSES,
      'flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-not-allowed',
      this.invalid() ? FIELD_INVALID_CLASSES : '',
    ),
  );

  protected readonly chevronClasses = computed(() =>
    cn('shrink-0 text-muted transition-transform duration-150', this.isOpen() ? 'rotate-180' : ''),
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.observer?.disconnect();
      this.close();
    });
  }

  ngAfterViewInit(): void {
    this.syncProjectedOptions();
    if (typeof MutationObserver !== 'undefined') {
      this.observer = new MutationObserver(() => this.syncProjectedOptions());
      this.observer.observe(this.projectedHost().nativeElement, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
      });
    }
  }

  @HostListener('document:pointerdown', ['$event'])
  @HostListener('document:click', ['$event'])
  onDocumentPointerOrClick(event: Event): void {
    if (!this.isOpen()) return;
    const target = event.target as Node | null;
    if (
      !this.elementRef.nativeElement.contains(target) &&
      !this.overlayRef?.overlayElement.contains(target)
    ) {
      this.close();
    }
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this._onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected optionId(index: number): string {
    return `${this.listboxId}-option-${index}`;
  }

  protected listboxClasses(): string {
    return cn(
      'max-h-64 w-full overflow-auto overscroll-contain rounded-xl border border-default bg-surface p-1.5 shadow-pop animate-scale-in',
    );
  }

  protected optionClasses(index: number): string {
    const opt = this.resolvedOptions()[index];
    const selected = opt && opt.value === this.value();
    return cn(
      'flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors duration-150',
      opt?.disabled && 'cursor-not-allowed opacity-50',
      selected
        ? 'bg-brand-500/10 font-medium text-brand-700 dark:text-brand-400'
        : index === this.activeIndex()
          ? 'bg-surface-2 text-fg'
          : 'text-fg hover:bg-surface-2',
    );
  }

  protected toggle(): void {
    if (this.disabled() || this.formDisabled()) return;
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.formDisabled()) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.open();
        return;
      }
      this.moveActive(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Home' && this.isOpen()) {
      event.preventDefault();
      this.activeIndex.set(0);
    } else if (event.key === 'End' && this.isOpen()) {
      event.preventDefault();
      this.activeIndex.set(Math.max(0, this.resolvedOptions().length - 1));
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.open();
      } else {
        const opt = this.resolvedOptions()[this.activeIndex()];
        if (opt) {
          this.selectOption(opt);
        } else {
          this.close();
        }
      }
    } else if (event.key === 'Escape' && this.isOpen()) {
      event.preventDefault();
      this.close();
    }
  }

  protected onBlur(): void {
    this.onTouched();
  }

  protected selectOption(option: NormalizedSelectOption): void {
    if (option.disabled) return;
    this.value.set(option.value);
    this._onChange(option.value);
    this.onTouched();
    this.close();
    this.triggerEl().nativeElement.focus();
  }

  private moveActive(delta: number): void {
    const opts = this.resolvedOptions();
    if (opts.length === 0) return;
    const current = this.activeIndex();
    const next =
      current < 0
        ? delta > 0
          ? 0
          : opts.length - 1
        : (current + delta + opts.length) % opts.length;
    this.activeIndex.set(next);
  }

  private syncProjectedOptions(): void {
    const host = this.projectedHost().nativeElement;
    const elements = Array.from(host.querySelectorAll('option'));
    const parsed: NormalizedSelectOption[] = elements
      .filter((el) => !(el.disabled && el.hidden && el.value === ''))
      .map((el) => ({
        value: el.value,
        label: (el.textContent ?? '').trim(),
        disabled: el.disabled,
      }));
    this.projectedOptions.set(parsed);
  }

  protected open(): void {
    if (this.overlayRef || this.disabled() || this.formDisabled()) return;
    const rect = this.triggerEl().nativeElement.getBoundingClientRect();
    this.overlayRef = this.overlay.create({
      width: rect.width > 0 ? rect.width : undefined,
      minWidth: 180,
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(this.triggerEl())
        .withPositions([
          {
            originX: 'start',
            originY: 'bottom',
            overlayX: 'start',
            overlayY: 'top',
            offsetY: 6,
          },
          {
            originX: 'start',
            originY: 'top',
            overlayX: 'start',
            overlayY: 'bottom',
            offsetY: -6,
          },
        ]),
      scrollStrategy: this.overlay.scrollStrategies.close(),
    });
    this.overlayRef
      .outsidePointerEvents()
      .pipe(filter((event) => !this.elementRef.nativeElement.contains(event.target as Node)))
      .subscribe(() => this.close());
    this.overlayRef
      .keydownEvents()
      .pipe(filter((event) => event.key === 'Escape'))
      .subscribe(() => {
        this.close();
        this.triggerEl().nativeElement.focus();
      });
    this.overlayRef.detachments().subscribe(() => this.onOverlayDetached());
    this.overlayRef.attach(new TemplatePortal(this.panelTemplate(), this.viewContainerRef));
    this.overlayRef.overlayElement.addEventListener('click', this.onPanelClick);

    const currentIdx = this.resolvedOptions().findIndex((o) => o.value === this.value());
    this.activeIndex.set(currentIdx >= 0 ? currentIdx : 0);
    this.isOpen.set(true);
  }

  protected close(): void {
    if (this.closing) return;
    this.closing = true;
    const ref = this.overlayRef;
    this.overlayRef = null;
    if (ref) {
      ref.overlayElement.removeEventListener('click', this.onPanelClick);
      ref.detach();
      ref.dispose();
    }
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.closing = false;
  }

  private onOverlayDetached(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.activeIndex.set(-1);
      if (this.overlayRef) {
        this.overlayRef.overlayElement.removeEventListener('click', this.onPanelClick);
        this.overlayRef.dispose();
        this.overlayRef = null;
      }
    }
  }
}
