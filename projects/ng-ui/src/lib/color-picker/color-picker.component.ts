import {
  Component,
  DestroyRef,
  ElementRef,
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
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import type { ConnectionPositionPair } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { filter } from 'rxjs';
import { LocaleService } from '../locale/locale.service';
import { FIELD_CONTEXT } from '../input/field-context.token';
import { cn } from '../utils/cn';
import { formatColor, hslaToRgba, parseColor, rgbaToHsla } from '../utils/color';
import type { ColorFormat, Rgba } from '../utils/color';

const FALLBACK_COLOR: Rgba = { r: 0, g: 0, b: 0, a: 1 };
const HUE_TRACK =
  'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)';

@Component({
  selector: 'ui-color-picker',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ColorPickerComponent),
      multi: true,
    },
  ],
  template: `
    <button
      #trigger
      type="button"
      [class]="triggerClasses()"
      [attr.id]="id() || null"
      [attr.aria-label]="triggerLabel()"
      aria-haspopup="dialog"
      [attr.aria-expanded]="open()"
      [attr.aria-invalid]="invalid() || null"
      [attr.aria-describedby]="describedBy() || null"
      [attr.aria-required]="ariaRequired() || null"
      [disabled]="disabled() || formDisabled()"
      (click)="toggle()"
    >
      <span class="checker" aria-hidden="true">
        <span class="swatch" [style.background-color]="cssColor()"></span>
      </span>
      <span class="truncate font-mono text-sm">{{ displayValue() }}</span>
    </button>

    <ng-template #panel>
      <div
        [class]="panelClasses()"
        role="dialog"
        [attr.aria-label]="triggerLabel()"
        (keydown)="onPanelKeydown($event)"
      >
        <label class="cp-row">
          <span class="cp-row-label">{{ locale.translate('colorPickerHue') }}</span>
          <input
            type="range"
            min="0"
            max="360"
            step="1"
            [value]="hue()"
            [style.background]="hueTrack"
            [attr.aria-label]="locale.translate('colorPickerHue')"
            [disabled]="disabled() || formDisabled()"
            (input)="onHueInput($event)"
          />
        </label>

        <label class="cp-row">
          <span class="cp-row-label">{{ locale.translate('colorPickerSaturation') }}</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            [value]="saturation()"
            [style.background]="saturationTrack()"
            [attr.aria-label]="locale.translate('colorPickerSaturation')"
            [disabled]="disabled() || formDisabled()"
            (input)="onSaturationInput($event)"
          />
        </label>

        <label class="cp-row">
          <span class="cp-row-label">{{ locale.translate('colorPickerLightness') }}</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            [value]="lightness()"
            [style.background]="lightnessTrack()"
            [attr.aria-label]="locale.translate('colorPickerLightness')"
            [disabled]="disabled() || formDisabled()"
            (input)="onLightnessInput($event)"
          />
        </label>

        @if (showAlpha()) {
          <label class="cp-row">
            <span class="cp-row-label">{{ locale.translate('colorPickerAlpha') }}</span>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              [value]="alpha()"
              [style.background]="alphaTrack()"
              [attr.aria-label]="locale.translate('colorPickerAlpha')"
              [disabled]="disabled() || formDisabled()"
              (input)="onAlphaInput($event)"
            />
          </label>
        }

        <input
          type="text"
          class="cp-text"
          [value]="displayValue()"
          [attr.name]="name() || null"
          [attr.aria-label]="locale.translate('colorPickerValue')"
          [disabled]="disabled() || formDisabled()"
          (change)="onTextChange($event)"
        />

        <div
          class="flex flex-wrap gap-1.5"
          role="group"
          [attr.aria-label]="locale.translate('colorPickerPresets')"
        >
          @for (preset of presets(); track preset) {
            <button
              type="button"
              class="cp-preset"
              [style.background-color]="preset"
              [attr.aria-label]="preset"
              [title]="preset"
              [disabled]="disabled() || formDisabled()"
              (click)="applyPreset(preset)"
            ></button>
          }
        </div>
      </div>
    </ng-template>
  `,
  styles: [
    `
      :host {
        display: inline-block;
      }

      .checker {
        display: inline-block;
        flex-shrink: 0;
        width: 1.25rem;
        height: 1.25rem;
        overflow: hidden;
        border-radius: 0.375rem;
        border: 1px solid var(--color-default);
        background: repeating-conic-gradient(
            var(--color-surface-2) 0% 25%,
            var(--color-surface) 0% 50%
          )
          50% / 8px 8px;
      }

      .swatch {
        display: block;
        width: 100%;
        height: 100%;
      }

      .cp-row {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--color-muted);
      }

      .cp-row-label {
        width: 5rem;
        flex-shrink: 0;
      }

      .cp-row input[type='range'] {
        width: 100%;
        height: 0.75rem;
        margin: 0;
        border-radius: 9999px;
        appearance: none;
        -webkit-appearance: none;
        cursor: pointer;
      }

      .cp-row input[type='range']:disabled {
        cursor: not-allowed;
      }

      .cp-row input[type='range']::-webkit-slider-thumb {
        width: 1rem;
        height: 1rem;
        border: 2px solid var(--color-surface);
        border-radius: 9999px;
        background: var(--color-surface);
        box-shadow:
          var(--shadow-soft),
          0 0 0 1px var(--color-default);
        appearance: none;
        -webkit-appearance: none;
      }

      .cp-row input[type='range']::-moz-range-thumb {
        width: 1rem;
        height: 1rem;
        border: 2px solid var(--color-surface);
        border-radius: 9999px;
        background: var(--color-surface);
        box-shadow:
          var(--shadow-soft),
          0 0 0 1px var(--color-default);
      }

      .cp-row input[type='range']:focus-visible {
        outline: 2px solid var(--color-brand-500);
        outline-offset: 4px;
      }

      .cp-text {
        width: 100%;
        border-radius: 0.375rem;
        border: 1px solid var(--color-default);
        background: var(--color-surface);
        padding: 0.25rem 0.5rem;
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
        color: var(--color-fg);
      }

      .cp-text:focus-visible {
        outline: 2px solid var(--color-brand-500);
        outline-offset: 2px;
      }

      .cp-preset {
        width: 1.5rem;
        height: 1.5rem;
        border-radius: 0.375rem;
        border: 1px solid var(--color-default);
        cursor: pointer;
      }

      .cp-preset:disabled {
        cursor: not-allowed;
        opacity: 0.5;
      }

      .cp-preset:focus-visible {
        outline: 2px solid var(--color-brand-500);
        outline-offset: 2px;
      }
    `,
  ],
})
export class ColorPickerComponent implements ControlValueAccessor {
  readonly value = model<string>('#000000');
  readonly format = input<ColorFormat>('hex');
  readonly presets = input<string[]>([]);
  readonly showAlpha = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  readonly name = input<string>();
  readonly ariaLabel = input<string>();

  protected readonly locale = inject(LocaleService);

  protected readonly open = signal(false);
  protected readonly formDisabled = signal(false);
  protected readonly hueTrack = HUE_TRACK;

  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly field = inject(FIELD_CONTEXT);
  private readonly triggerEl = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panelTemplate = viewChild.required<TemplateRef<unknown>>('panel');

  private overlayRef: OverlayRef | null = null;
  private closing = false;
  private destroyed = false;
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.disposeOverlay();
    });
  }

  protected readonly color = computed<Rgba>(() => parseColor(this.value()) ?? FALLBACK_COLOR);
  protected readonly hsla = computed(() => rgbaToHsla(this.color()));
  protected readonly displayValue = computed(() => formatColor(this.color(), this.format()));
  protected readonly hue = computed(() => Math.round(this.hsla().h));
  protected readonly saturation = computed(() => Math.round(this.hsla().s));
  protected readonly lightness = computed(() => Math.round(this.hsla().l));
  protected readonly alpha = computed(() => Math.round(this.color().a * 100));
  protected readonly cssColor = computed(() => {
    const { r, g, b, a } = this.color();
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  });
  protected readonly triggerLabel = computed(
    () => this.ariaLabel() || this.locale.translate('colorPickerOpen'),
  );
  protected readonly describedBy = computed(() => {
    const ids = [this.field.errorId(), this.field.hintId()].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  });
  protected readonly ariaRequired = computed(() => this.field.required() || null);
  protected readonly saturationTrack = computed(() => {
    const { h, l } = this.hsla();
    return `linear-gradient(to right, hsl(${h} 0% ${l}%), hsl(${h} 100% ${l}%))`;
  });
  protected readonly lightnessTrack = computed(() => {
    const { h, s } = this.hsla();
    return `linear-gradient(to right, hsl(${h} ${s}% 0%), hsl(${h} ${s}% 50%), hsl(${h} ${s}% 100%))`;
  });
  protected readonly alphaTrack = computed(() => {
    const { r, g, b } = this.color();
    return `linear-gradient(to right, rgba(${r}, ${g}, ${b}, 0), rgba(${r}, ${g}, ${b}, 1))`;
  });
  protected readonly triggerClasses = computed(() =>
    cn(
      'inline-flex h-10 max-w-full items-center gap-2 rounded-lg border border-default bg-surface px-3 text-fg shadow-soft transition-colors',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500',
      this.invalid() ? 'border-danger' : '',
      this.disabled() || this.formDisabled()
        ? 'cursor-not-allowed opacity-50'
        : 'cursor-pointer hover:bg-surface-2',
    ),
  );
  protected readonly panelClasses = computed(() =>
    cn(
      'flex w-64 max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-xl border border-default bg-surface p-4 shadow-pop',
      'animate-scale-in',
    ),
  );

  writeValue(value: string | null): void {
    this.value.set(value && parseColor(value) ? value : '#000000');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected toggle(): void {
    if (this.open()) {
      this.close();
    } else {
      this.openPanel();
    }
  }

  protected onHueInput(event: Event): void {
    this.commit(
      hslaToRgba({ ...this.hsla(), h: Number((event.target as HTMLInputElement).value) }),
    );
  }

  protected onSaturationInput(event: Event): void {
    this.commit(
      hslaToRgba({ ...this.hsla(), s: Number((event.target as HTMLInputElement).value) }),
    );
  }

  protected onLightnessInput(event: Event): void {
    this.commit(
      hslaToRgba({ ...this.hsla(), l: Number((event.target as HTMLInputElement).value) }),
    );
  }

  protected onAlphaInput(event: Event): void {
    this.commit({ ...this.color(), a: Number((event.target as HTMLInputElement).value) / 100 });
  }

  protected onTextChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const parsed = parseColor(input.value);
    if (parsed) {
      this.commit(parsed);
    } else {
      input.value = this.displayValue();
    }
  }

  protected applyPreset(preset: string): void {
    const parsed = parseColor(preset);
    if (!parsed) return;
    this.commit(parsed);
    this.close();
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.close();
    }
  }

  private commit(color: Rgba): void {
    const formatted = formatColor(color, this.format());
    this.value.set(formatted);
    this.onChange(formatted);
  }

  private openPanel(): void {
    if (this.overlayRef || this.disabled() || this.formDisabled()) return;
    this.overlayRef = this.overlay.create({
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(this.triggerEl())
        .withPositions([this.buildPosition('bottom'), this.buildPosition('top')]),
      scrollStrategy: this.overlay.scrollStrategies.close(),
      usePopover: false,
    });
    this.overlayRef
      .outsidePointerEvents()
      .pipe(filter((event) => !this.isTrigger(event.target)))
      .subscribe(() => this.close());
    this.overlayRef
      .keydownEvents()
      .pipe(filter((event) => event.key === 'Escape'))
      .subscribe(() => this.close());
    this.overlayRef.detachments().subscribe(() => this.onOverlayDetached());
    this.overlayRef.attach(new TemplatePortal(this.panelTemplate(), this.viewContainerRef));
    this.open.set(true);
  }

  private close(): void {
    if (this.closing) return;
    this.closing = true;
    const wasOpen = this.open();
    this.disposeOverlay();
    this.open.set(false);
    this.closing = false;
    if (wasOpen) {
      this.onTouched();
      this.triggerEl().nativeElement.focus();
    }
  }

  private disposeOverlay(): void {
    const ref = this.overlayRef;
    this.overlayRef = null;
    ref?.dispose();
  }

  private onOverlayDetached(): void {
    // On destroy the overlay is disposed directly, and a signal write would emit into
    // a destroyed OutputRef (NG0953). The closing path already owns its state update.
    if (this.destroyed || this.closing) return;
    this.disposeOverlay();
    this.open.set(false);
  }

  private isTrigger(target: EventTarget | null): boolean {
    return !!target && this.triggerEl().nativeElement.contains(target as Node);
  }

  private buildPosition(placement: 'top' | 'bottom'): ConnectionPositionPair {
    return {
      originX: 'start',
      originY: placement === 'top' ? 'top' : 'bottom',
      overlayX: 'start',
      overlayY: placement === 'top' ? 'bottom' : 'top',
      offsetY: placement === 'top' ? -8 : 8,
    };
  }
}
