import { Component, booleanAttribute, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowUpRight } from '@lucide/angular';
import { cn } from '../utils/cn';
import { LocaleService } from '../locale/locale.service';

export type LinkVariant = 'default' | 'primary' | 'secondary' | 'danger' | 'link';

const VARIANT_CLASSES: Record<LinkVariant, string> = {
  default: 'text-fg hover:text-brand-700 dark:hover:text-brand-300',
  primary: 'font-medium text-brand-700 hover:text-brand-500 dark:text-brand-300',
  secondary: 'text-fg hover:text-fg/80',
  danger: 'text-danger hover:text-danger-strong',
  link: 'text-muted hover:text-fg',
};

@Component({
  selector: 'ui-link',
  standalone: true,
  imports: [RouterLink, LucideArrowUpRight],
  template: `
    @if (routerUrl()) {
      <a
        [routerLink]="routerUrl()"
        [class]="classes()"
        [target]="resolvedTarget()"
        [attr.rel]="resolvedRel()"
        [attr.aria-disabled]="disabled() ? 'true' : null"
        [attr.tabindex]="disabled() ? -1 : null"
        (click)="emitClick($event)"
      >
        <ng-content />
        @if (external()) {
          <svg
            lucideArrowUpRight
            [size]="14"
            [strokeWidth]="2"
            class="ml-0.5 shrink-0"
            aria-hidden="true"
          />
          <span class="sr-only">{{ externalText() }}</span>
        }
      </a>
    } @else {
      <a
        [attr.href]="url() || null"
        [class]="classes()"
        [target]="resolvedTarget()"
        [attr.rel]="resolvedRel()"
        [attr.aria-disabled]="disabled() ? 'true' : null"
        [attr.tabindex]="disabled() ? -1 : null"
        (click)="emitClick($event)"
      >
        <ng-content />
        @if (external()) {
          <svg
            lucideArrowUpRight
            [size]="14"
            [strokeWidth]="2"
            class="ml-0.5 shrink-0"
            aria-hidden="true"
          />
          <span class="sr-only">{{ externalText() }}</span>
        }
      </a>
    }
  `,
  styles: [
    `
      :host {
        display: inline-block;
      }

      a {
        --link-transition: 0.2s;
        transition: color var(--link-transition);
      }
    `,
  ],
})
export class LinkComponent {
  readonly variant = input<LinkVariant>('default');
  readonly url = input<string>('');
  readonly routerUrl = input<string | unknown[] | null>(null);
  readonly target = input<string>('_self');
  readonly rel = input<string>('');
  readonly external = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly clicked = output<void>();

  private readonly locale = inject(LocaleService);

  protected readonly externalText = computed(() => this.locale.translate('opensInNewTab'));

  protected readonly resolvedTarget = computed(() => (this.external() ? '_blank' : this.target()));

  protected readonly resolvedRel = computed(() => {
    if (this.rel()) {
      return this.rel();
    }
    return this.resolvedTarget() === '_blank' ? 'noopener noreferrer' : null;
  });

  protected readonly classes = computed(() =>
    cn(
      'inline-flex items-center rounded-sm underline underline-offset-4',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50',
      VARIANT_CLASSES[this.variant()],
      this.disabled() && 'cursor-not-allowed opacity-50',
    ),
  );

  protected emitClick(event: MouseEvent): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }
    this.clicked.emit();
  }
}
