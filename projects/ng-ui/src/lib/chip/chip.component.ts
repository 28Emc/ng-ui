import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { LucideX } from '@lucide/angular';
import { cn } from '../utils/cn';
import { LocaleService } from '../locale/locale.service';

export type ChipVariant = 'default' | 'brand' | 'success' | 'warning' | 'info' | 'danger';

const VARIANT_CLASSES: Record<ChipVariant, string> = {
  default: 'bg-surface-2 text-fg',
  brand: 'bg-brand-500/10 text-brand-700 dark:text-brand-300',
  success: 'bg-success/10 text-success-strong',
  warning: 'bg-warning/10 text-warning-strong',
  info: 'bg-info/10 text-info-strong',
  danger: 'bg-danger/10 text-danger-strong',
};

@Component({
  selector: 'ui-chip',
  standalone: true,
  imports: [LucideX],
  host: { '[class]': 'classes()' },
  template: `
    @if (showIcon()) {
      <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true"></span>
    }
    <span class="select-none">{{ label() }}</span>
    @if (removable()) {
      <button
        type="button"
        [class]="removeClasses()"
        [attr.aria-label]="removeLabel() || removeText()"
        [disabled]="disabled()"
        (mousedown)="$event.preventDefault()"
        (click)="removed.emit()"
      >
        <svg lucideX [size]="12" [strokeWidth]="2.5" aria-hidden="true" />
      </button>
    }
  `,
})
export class ChipComponent {
  readonly label = input<string>('');
  readonly variant = input<ChipVariant>('default');
  readonly removable = input(false, { transform: booleanAttribute });
  readonly showIcon = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly removeLabel = input<string>('');

  readonly removed = output<void>();

  private readonly locale = inject(LocaleService);

  protected readonly removeText = computed(() =>
    `${this.locale.translate('remove')} ${this.label()}`.trim(),
  );

  protected readonly classes = computed(() =>
    cn(
      'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium',
      this.disabled() ? 'bg-surface-2 text-muted' : VARIANT_CLASSES[this.variant()],
    ),
  );

  protected readonly removeClasses = computed(() =>
    cn(
      'inline-flex shrink-0 items-center justify-center rounded-sm',
      'transition-colors duration-150 hover:bg-fg/10',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50',
      'disabled:cursor-not-allowed',
    ),
  );
}
