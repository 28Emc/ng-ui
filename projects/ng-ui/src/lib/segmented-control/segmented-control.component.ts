import {
  Component,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { cn } from '../utils/cn';

export interface SegmentedControlOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export type SegmentedControlSize = 'sm' | 'md';

@Component({
  selector: 'ui-segmented-control',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SegmentedControlComponent),
      multi: true,
    },
  ],
  template: `
    <div
      role="radiogroup"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-disabled]="disabled() || formDisabled() || null"
      [class]="groupClasses()"
    >
      @for (option of options(); track option.value) {
        <button
          type="button"
          role="radio"
          [attr.aria-checked]="value() === option.value"
          [disabled]="disabled() || formDisabled() || option.disabled"
          [class]="optionClasses(option)"
          (click)="select(option)"
        >
          {{ option.label }}
        </button>
      }
    </div>
  `,
})
export class SegmentedControlComponent implements ControlValueAccessor {
  readonly options = input.required<SegmentedControlOption[]>();
  readonly value = model<string | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly size = input<SegmentedControlSize>('md');
  readonly ariaLabel = input('');

  protected readonly formDisabled = signal(false);

  private onChange: (value: string | null) => void = () => {};
  private onTouched: () => void = () => {};

  protected readonly groupClasses = computed(() =>
    cn(
      'inline-grid grid-flow-col gap-1 rounded-xl border border-default bg-surface-2 p-1',
      this.fullWidth() && 'grid w-full',
    ),
  );

  protected optionClasses(option: SegmentedControlOption): string {
    return cn(
      'rounded-lg px-3 text-sm font-medium text-muted transition-colors',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50',
      'disabled:cursor-not-allowed disabled:opacity-50',
      this.size() === 'sm' ? 'h-8 text-xs' : 'h-9',
      this.fullWidth() && 'min-w-0',
      this.value() === option.value
        ? 'bg-surface text-fg shadow-soft'
        : 'hover:bg-surface/70 hover:text-fg',
    );
  }

  protected select(option: SegmentedControlOption): void {
    if (
      option.disabled ||
      this.disabled() ||
      this.formDisabled() ||
      this.value() === option.value
    ) {
      return;
    }
    this.value.set(option.value);
    this.onChange(option.value);
    this.onTouched();
  }

  writeValue(value: string | null): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}
