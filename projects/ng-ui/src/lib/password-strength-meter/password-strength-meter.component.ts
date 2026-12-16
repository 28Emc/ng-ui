import {
  Component,
  computed,
  forwardRef,
  inject,
  input,
  signal,
  booleanAttribute,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideCheck, LucideEye, LucideEyeOff } from '@lucide/angular';
import { cn } from '../utils/cn';
import { FIELD_CLASSES, FIELD_INVALID_CLASSES } from '../input/field-base';
import { FIELD_CONTEXT } from '../input/field-context.token';
import { LocaleService, type UiStringKey } from '../locale/locale.service';
import {
  PASSWORD_CRITERIA,
  PASSWORD_SEGMENTS,
  evaluatePassword,
  type PasswordChecks,
  type PasswordStrengthLevel,
} from './password-strength.utils';

const LEVEL_TEXT_CLASSES: Record<PasswordStrengthLevel, string> = {
  empty: 'text-muted',
  weak: 'text-red-700 dark:text-red-400',
  fair: 'text-amber-700 dark:text-amber-400',
  good: 'text-lime-700 dark:text-lime-400',
  strong: 'text-green-700 dark:text-green-400',
};

const LEVEL_BAR_CLASSES: Record<PasswordStrengthLevel, string> = {
  empty: 'bg-surface-2',
  weak: 'bg-red-500',
  fair: 'bg-amber-500',
  good: 'bg-lime-500',
  strong: 'bg-green-500',
};

const CRITERIA_LABEL_KEYS: Record<keyof PasswordChecks, UiStringKey> = {
  length: 'passwordCriteriaLength',
  lowercase: 'passwordCriteriaLowercase',
  uppercase: 'passwordCriteriaUppercase',
  digit: 'passwordCriteriaDigit',
  symbol: 'passwordCriteriaSymbol',
};

const LEVEL_LABEL_KEYS: Record<PasswordStrengthLevel, UiStringKey> = {
  empty: 'passwordLevelEmpty',
  weak: 'passwordLevelWeak',
  fair: 'passwordLevelFair',
  good: 'passwordLevelGood',
  strong: 'passwordLevelStrong',
};

@Component({
  selector: 'ui-password-strength-meter',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PasswordStrengthMeterComponent),
      multi: true,
    },
  ],
  imports: [LucideCheck, LucideEye, LucideEyeOff],
  template: `
    <div>
      <div class="relative">
        <input
          [class]="classes()"
          [type]="revealed() ? 'text' : 'password'"
          [value]="password()"
          [placeholder]="placeholder()"
          [attr.autocomplete]="autocomplete() || null"
          [disabled]="disabled() || formDisabled()"
          [attr.aria-invalid]="invalid() || null"
          [attr.aria-required]="ariaRequired() || null"
          [attr.aria-describedby]="describedBy()"
          (input)="onInput($event)"
          (blur)="onTouched()"
        />
        <button
          type="button"
          class="absolute inset-y-0 right-0 inline-flex items-center px-3 text-muted hover:text-fg disabled:cursor-not-allowed disabled:opacity-50"
          [disabled]="disabled() || formDisabled()"
          [attr.aria-label]="toggleLabel()"
          [attr.aria-pressed]="revealed()"
          (click)="toggleVisibility()"
        >
          @if (revealed()) {
            <svg lucideEyeOff [size]="16" aria-hidden="true"></svg>
          } @else {
            <svg lucideEye [size]="16" aria-hidden="true"></svg>
          }
        </button>
      </div>

      @if (password()) {
        <div
          class="mt-2 flex items-center gap-2"
          role="meter"
          [attr.aria-label]="strengthLabel()"
          [attr.aria-valuenow]="strength().score"
          [attr.aria-valuemin]="0"
          [attr.aria-valuemax]="PASSWORD_SEGMENTS"
        >
          <div class="flex flex-1 gap-1" aria-hidden="true">
            @for (segment of segments; track segment) {
              <span class="h-1.5 flex-1 rounded-full" [class]="segmentClasses(segment)"></span>
            }
          </div>
          <span class="text-xs font-medium" [class]="levelTextClass()">
            {{ strengthLabel() }}
          </span>
        </div>
      }

      @if (showCriteria()) {
        <ul class="mt-2 space-y-1">
          @for (criterion of criteria; track criterion.key) {
            <li
              class="flex items-center gap-1.5 text-xs"
              [class.text-fg]="strength().checks[criterion.key]"
              [class.text-muted]="!strength().checks[criterion.key]"
            >
              @if (strength().checks[criterion.key]) {
                <svg
                  lucideCheck
                  [size]="14"
                  class="text-green-700 dark:text-green-400"
                  aria-hidden="true"
                ></svg>
              }
              <span>{{ criterionLabel(criterion.key) }}</span>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class PasswordStrengthMeterComponent implements ControlValueAccessor {
  readonly placeholder = input('');
  readonly autocomplete = input('current-password');
  readonly showCriteria = input(true, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly PASSWORD_SEGMENTS = PASSWORD_SEGMENTS;
  protected readonly criteria = PASSWORD_CRITERIA;
  protected readonly segments = Array.from({ length: PASSWORD_SEGMENTS }, (_, i) => i);
  protected readonly password = signal('');
  protected readonly revealed = signal(false);
  protected readonly formDisabled = signal(false);

  private readonly field = inject(FIELD_CONTEXT);
  private readonly locale = inject(LocaleService);
  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  protected readonly strength = computed(() => evaluatePassword(this.password()));
  protected readonly describedBy = computed(() => {
    const ids = [this.field.errorId(), this.field.hintId()].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  });
  protected readonly ariaRequired = computed(() => this.field.required() || null);
  protected readonly classes = computed(() =>
    cn(FIELD_CLASSES, this.invalid() ? FIELD_INVALID_CLASSES : ''),
  );
  protected readonly strengthLabel = computed(() =>
    this.locale.translate(LEVEL_LABEL_KEYS[this.strength().level]),
  );
  protected readonly levelTextClass = computed(() => LEVEL_TEXT_CLASSES[this.strength().level]);
  protected readonly toggleLabel = computed(() =>
    this.locale.translate(this.revealed() ? 'passwordHide' : 'passwordShow'),
  );

  writeValue(value: string | null): void {
    this.password.set(value ?? '');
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

  protected onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.password.set(value);
    this.onChange(value);
  }

  protected toggleVisibility(): void {
    this.revealed.update((revealed) => !revealed);
  }

  protected criterionLabel(key: keyof PasswordChecks): string {
    return this.locale.translate(CRITERIA_LABEL_KEYS[key]);
  }

  protected segmentClasses(index: number): string {
    return index < this.strength().score
      ? LEVEL_BAR_CLASSES[this.strength().level]
      : 'bg-surface-2';
  }
}
