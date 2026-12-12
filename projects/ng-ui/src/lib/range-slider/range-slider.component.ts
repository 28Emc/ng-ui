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
import { LocaleService } from '../locale/locale.service';

export type RangeSliderSize = 'sm' | 'md' | 'lg';
export type RangeSliderValue = [number, number];

@Component({
  selector: 'ui-range-slider',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RangeSliderComponent),
      multi: true,
    },
  ],
  template: `
    <div [class]="wrapClasses()" role="group" [attr.aria-label]="ariaLabel() || null">
      <div class="track" aria-hidden="true"></div>
      <div
        class="fill"
        aria-hidden="true"
        [style.left]="fillLeft()"
        [style.right]="fillRight()"
      ></div>
      <input
        type="range"
        class="thumb-input start"
        [min]="min()"
        [max]="max()"
        [step]="step()"
        [value]="start()"
        [attr.id]="id() ? id() + '-start' : null"
        [attr.name]="name() ? name() + '-start' : null"
        [attr.aria-label]="startText()"
        [attr.aria-describedby]="describedBy() || null"
        [attr.aria-invalid]="invalid() || null"
        [attr.aria-required]="ariaRequired() || null"
        [disabled]="disabled() || formDisabled()"
        (input)="onStart($event)"
        (blur)="onTouched()"
      />
      <input
        type="range"
        class="thumb-input end"
        [min]="min()"
        [max]="max()"
        [step]="step()"
        [value]="end()"
        [attr.id]="id() ? id() + '-end' : null"
        [attr.name]="name() ? name() + '-end' : null"
        [attr.aria-label]="endText()"
        [attr.aria-describedby]="describedBy() || null"
        [attr.aria-invalid]="invalid() || null"
        [attr.aria-required]="ariaRequired() || null"
        [disabled]="disabled() || formDisabled()"
        (input)="onEnd($event)"
        (blur)="onTouched()"
      />
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .range-wrap {
        --rs-track: 6px;
        --rs-thumb: 18px;
        --rs-fill: var(--color-brand-500);
        position: relative;
        height: calc(var(--rs-thumb) + 8px);
      }

      .range-wrap.is-invalid {
        --rs-fill: var(--color-danger);
      }

      .range-wrap.is-disabled {
        opacity: 0.5;
      }

      .range-wrap.is-sm {
        --rs-track: 4px;
        --rs-thumb: 14px;
      }

      .range-wrap.is-md {
        --rs-track: 6px;
        --rs-thumb: 18px;
      }

      .range-wrap.is-lg {
        --rs-track: 8px;
        --rs-thumb: 22px;
      }

      .track,
      .fill {
        position: absolute;
        top: 50%;
        height: var(--rs-track);
        border-radius: 9999px;
        transform: translateY(-50%);
      }

      .track {
        left: 0;
        right: 0;
        background: var(--color-surface-2);
      }

      .fill {
        background: var(--rs-fill);
      }

      .thumb-input {
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        width: 100%;
        height: calc(var(--rs-thumb) + 8px);
        margin: 0;
        padding: 0;
        border: none;
        background: transparent;
        transform: translateY(-50%);
        appearance: none;
        -webkit-appearance: none;
        pointer-events: none;
      }

      .thumb-input.end {
        z-index: 2;
      }

      .thumb-input::-webkit-slider-runnable-track {
        height: var(--rs-track);
        border: none;
        background: transparent;
      }

      .thumb-input::-webkit-slider-thumb {
        width: var(--rs-thumb);
        height: var(--rs-thumb);
        margin-top: calc((var(--rs-track) - var(--rs-thumb)) / 2);
        border: 2px solid var(--rs-fill);
        border-radius: 9999px;
        background: var(--color-surface);
        box-shadow: var(--shadow-soft);
        cursor: pointer;
        appearance: none;
        -webkit-appearance: none;
        pointer-events: auto;
      }

      .thumb-input:focus-visible::-webkit-slider-thumb {
        box-shadow: 0 0 0 4px color-mix(in srgb, var(--rs-fill) 25%, transparent);
      }

      .thumb-input:disabled::-webkit-slider-thumb {
        border-color: var(--color-default);
        cursor: not-allowed;
      }

      .thumb-input::-moz-range-track {
        height: var(--rs-track);
        background: transparent;
      }

      .thumb-input::-moz-range-thumb {
        width: var(--rs-thumb);
        height: var(--rs-thumb);
        border: 2px solid var(--rs-fill);
        border-radius: 9999px;
        background: var(--color-surface);
        box-shadow: var(--shadow-soft);
        cursor: pointer;
        pointer-events: auto;
      }

      .thumb-input:focus-visible::-moz-range-thumb {
        box-shadow: 0 0 0 4px color-mix(in srgb, var(--rs-fill) 25%, transparent);
      }

      .thumb-input:disabled::-moz-range-thumb {
        border-color: var(--color-default);
        cursor: not-allowed;
      }
    `,
  ],
})
export class RangeSliderComponent implements ControlValueAccessor {
  readonly value = model<RangeSliderValue>([0, 100]);
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  readonly size = input<RangeSliderSize>('md');
  readonly id = input<string>();
  readonly name = input<string>();
  readonly ariaLabel = input<string>();
  readonly startLabel = input<string>();
  readonly endLabel = input<string>();
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly field = inject(FIELD_CONTEXT);
  private readonly locale = inject(LocaleService);

  private onChange: (value: RangeSliderValue) => void = () => {};
  protected onTouched: () => void = () => {};
  protected readonly formDisabled = signal(false);

  protected readonly startText = computed(
    () => this.startLabel() || this.locale.translate('rangeStart'),
  );
  protected readonly endText = computed(() => this.endLabel() || this.locale.translate('rangeEnd'));

  protected readonly start = computed(() =>
    Math.min(this.clamp(this.value()[0]), this.clamp(this.value()[1])),
  );
  protected readonly end = computed(() =>
    Math.max(this.clamp(this.value()[0]), this.clamp(this.value()[1])),
  );

  protected readonly describedBy = computed(() => {
    const ids = [this.field.errorId(), this.field.hintId()].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  });
  protected readonly ariaRequired = computed(() => this.field.required() || null);

  protected readonly wrapClasses = computed(() =>
    cn(
      'range-wrap',
      `is-${this.size()}`,
      this.invalid() ? 'is-invalid' : '',
      this.disabled() || this.formDisabled() ? 'is-disabled' : '',
    ),
  );

  protected readonly fillLeft = computed(() => `${this.percent(this.start()).toFixed(2)}%`);
  protected readonly fillRight = computed(() => `${(100 - this.percent(this.end())).toFixed(2)}%`);

  writeValue(value: RangeSliderValue | null): void {
    if (!value) {
      this.value.set([this.min(), this.max()]);
      return;
    }
    const first = this.clamp(value[0]);
    const second = this.clamp(value[1]);
    this.value.set(first <= second ? [first, second] : [second, first]);
  }

  registerOnChange(fn: (value: RangeSliderValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected onStart(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    this.commit([Math.min(raw, this.end()), this.end()]);
  }

  protected onEnd(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    this.commit([this.start(), Math.max(raw, this.start())]);
  }

  private commit(value: RangeSliderValue): void {
    this.value.set(value);
    this.onChange(value);
  }

  private percent(value: number): number {
    const span = this.max() - this.min();
    if (span <= 0) {
      return 0;
    }
    return ((value - this.min()) / span) * 100;
  }

  private clamp(value: number): number {
    return Math.min(this.max(), Math.max(this.min(), value));
  }
}
