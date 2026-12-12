import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
  booleanAttribute,
} from '@angular/core';
import {
  LucideAlertCircle,
  LucideCheckCircle2,
  LucideInfo,
  LucideTriangleAlert,
  LucideX,
} from '@lucide/angular';
import { cn } from '../utils/cn';
import { LocaleService } from '../locale/locale.service';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

const CONTAINER_CLASSES: Record<AlertVariant, string> = {
  info: 'border-info/30 bg-info/10',
  success: 'border-success/30 bg-success/10',
  warning: 'border-warning/30 bg-warning/10',
  danger: 'border-danger/30 bg-danger/10',
};

const ICON_CLASSES: Record<AlertVariant, string> = {
  info: 'text-info-strong',
  success: 'text-success-strong',
  warning: 'text-warning-strong',
  danger: 'text-danger-strong',
};

@Component({
  selector: 'ui-alert',
  standalone: true,
  imports: [LucideAlertCircle, LucideCheckCircle2, LucideInfo, LucideTriangleAlert, LucideX],
  template: `
    @if (!closed()) {
      <div [class]="containerClasses()" [attr.role]="role()">
        @switch (variant()) {
          @case ('success') {
            <svg lucideCheckCircle2 [class]="iconClasses()" [size]="20" aria-hidden="true" />
          }
          @case ('warning') {
            <svg lucideTriangleAlert [class]="iconClasses()" [size]="20" aria-hidden="true" />
          }
          @case ('danger') {
            <svg lucideAlertCircle [class]="iconClasses()" [size]="20" aria-hidden="true" />
          }
          @default {
            <svg lucideInfo [class]="iconClasses()" [size]="20" aria-hidden="true" />
          }
        }

        <div class="min-w-0 flex-1 space-y-1">
          @if (title()) {
            <p class="font-medium text-fg">{{ title() }}</p>
          }
          <div class="text-sm text-fg">
            <ng-content />
          </div>
        </div>

        @if (dismissible()) {
          <button
            type="button"
            [class]="closeClasses()"
            [attr.aria-label]="closeText()"
            (click)="dismiss()"
          >
            <svg lucideX [size]="16" aria-hidden="true" />
          </button>
        }
      </div>
    }
  `,
})
export class AlertComponent {
  readonly variant = input<AlertVariant>('info');
  readonly title = input<string>();
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly closeLabel = input<string>();

  readonly dismissed = output<void>();

  private readonly locale = inject(LocaleService);
  protected readonly closed = signal(false);

  protected readonly role = computed(() =>
    this.variant() === 'danger' || this.variant() === 'warning' ? 'alert' : 'status',
  );
  protected readonly closeText = computed(
    () => this.closeLabel() || this.locale.translate('close'),
  );

  protected readonly containerClasses = computed(() =>
    cn('flex items-start gap-3 rounded-xl border p-4', CONTAINER_CLASSES[this.variant()]),
  );
  protected readonly iconClasses = computed(() =>
    cn('mt-0.5 h-5 w-5 shrink-0', ICON_CLASSES[this.variant()]),
  );
  protected readonly closeClasses = computed(() =>
    cn(
      'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted',
      'transition-colors hover:bg-fg/5 hover:text-fg',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
    ),
  );

  protected dismiss(): void {
    this.closed.set(true);
    this.dismissed.emit();
  }
}
