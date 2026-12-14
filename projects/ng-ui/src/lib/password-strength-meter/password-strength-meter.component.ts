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
import {
  PASSWORD_CRITERIA,
  PASSWORD_LEVEL_LABELS,
  PASSWORD_SEGMENTS,
  evaluatePassword,
  type PasswordStrengthLevel,
} from './password-strength.utils';
import { LocaleService } from '../locale/locale.service';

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
          [placeholder]="placeholder()