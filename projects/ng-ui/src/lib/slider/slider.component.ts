import {
  Component,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
  booleanAttribute,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { cn } from '../utils/cn';
import { FIELD_CONTEXT } from '../input/field-context.token';

export type SliderSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ui-slider',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SliderComponent),
      multi: true,
    },
  ],
  template: `
    <input
      type="range"
      [class]="classes()"
      [style]="progressStyle()"
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [value]="value()"
      [attr.id]="id() || null"
      [attr.name]="name() || null"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-describedby]="describedBy() || null"
      [attr.aria-invalid]="invalid() || null"
      [attr.aria-required]="ariaRequired() || null"
      [disabled]="disabled() || formDisabled()"
      (input)="onInput($event)"
      (blur)="onTouched()"
    />
  `,
  styles: [
    `
      :host {
        display: block;
      }

      input[type='range'] {
        --slider-track: 6px;
        --slider-thumb: 18px;
        --slider-progress: 0%;
        --slider-fill: var(--color-brand-500);
        width: 100%;
        margin: 0;
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        cursor: pointer;
      }

      input[type='range']:disabled {
        cursor: not-allowed;
      }

      input[type='range']::-webkit-slider-runnable-track {
        height: var(--slider-track);
        border-radius: 9999px;
        background: linear-gradient(
          to right,
          var(--slider-fill) 0 var(--slider-progress),
          var(--color-surface-2) var(--slider-progress) 100%
        );
      }

      input[type='range']::-webkit-slider-thumb {
        width: var(--slider-thumb);
        height: var(--slider-thumb);
        margin-top: calc((var(--slider-track) - var(--slider-thumb)) / 2);
        border: 2px solid var(--slider-fill);
        border-radius: 9999px;
        background: var(--color-surface);
        box-shadow: var(--shadow-soft);
        appearance: none;
        -webkit-appearance: none;
      }

      input[type='range']::-moz-range-track {
        height: var(--slider-track);
        border-radius: 9999px;
        background: var(--color-surface-2);
      }

      input[type='range']::-moz-range-progress {
        height: var(--slider-track);
        border-radius: 9999px;
        background: var(--slider-fill);
      }

      input[type='range']::-moz-range-thumb {
        width: var(--slider-thumb);
        height: var(--slider-thumb);
        border: 2px solid var(--slider-fill);
        border-radius: 9999px;
        background: var(--color-surface);
        box-shadow: var(--shadow-soft);
      }

      input[type='range']:focus-visible {
        outline: 2px solid var(--color-brand-500);
        outline-offset: 6px;
        border-radius: 9999px;
      }

      input[type='range']:disabled::-webkit-slider-thumb {
        border-color: var(--color-default);
      }

      input[type='range']:disabled::-moz-range-thumb {
        border-color: var(--color-default);
      }

      input[type='range'].is-invalid {
        --slider-fill: var(--color-danger);
      }

      input[type='range'].is-sm {
        --slider-track: 4px;
        --slider-thumb: 14px;
      }

      input[type='range'].is-md {
        --slider-track: 6px;
        --slider-thumb: 18px;
      }

      input[type='range'].is-lg {
        --slider-track: 8px;
        --slider-thumb: 22px;
      }
    `,
  ],
})
export class SliderComponent implements ControlValueAccessor {
  readonly value = model(0);
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  readonly size = input<SliderSize>('md');
  readonly id = input<string>();
  readonly name = input<string>();
  readonly ariaLabel = input<string>();
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly field = inject(FIELD_CONTEXT);

  private onChange: (value: number) => void = () => {};
  protected onTouched: () => void = () => {};
  protected readonly formDisabled = signal(false);

  protected readonly describedBy = computed(() => {
    const ids = [this.field.errorId(), this.field.hintId()].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  });
  protected readonly ariaRequired = computed(() => this.field.required() || null);

  protected readonly classes = computed(() =>
    cn(
      'block',
      `is-${this.size()}`,
      this.invalid() ? 'is-invalid' : '',
      this.disabled() || this.formDisabled() ? 'opacity-50' : '',
    ),
  );

  protected readonly progressStyle = computed(() => {
    const min = this.min();
    const max = this.max();
    const span = max - min;
    const ratio = span > 0 ? (Math.min(max, Math.max(min, this.value())) - min) / span : 0;
    return { '--slider-progress': `${(ratio * 100).toFixed(2)}%` };
  });

  writeValue(value: number | null): void {
    this.value.set(this.clamp(value ?? this.min()));
  }

  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected onInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.value.set(value);
    this.onChange(value);
  }

  private clamp(value: number): number {
    return Math.min(this.max(), Math.max(this.min(), value));
  }
}
