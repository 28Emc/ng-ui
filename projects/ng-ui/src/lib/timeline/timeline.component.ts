import { Component, booleanAttribute, computed, input } from '@angular/core';
import { AvatarComponent } from '../avatar/avatar.component';
import { BadgeComponent, type BadgeVariant } from '../feedback/badge.component';
import { SkeletonComponent } from '../feedback/skeleton.component';
import { UiIconComponent } from '../icon/ui-icon.component';
import { cn } from '../utils/cn';

export type TimelineStatus = 'default' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

export interface TimelineItem {
  id: string | number;
  title: string;
  description?: string;
  time?: string;
  status?: TimelineStatus;
  icon?: string;
  avatarName?: string;
  avatarColor?: string;
}

export type TimelineLayout = 'vertical' | 'horizontal';

@Component({
  selector: 'ui-timeline',
  standalone: true,
  imports: [AvatarComponent, BadgeComponent, SkeletonComponent, UiIconComponent],
  template: `
    @if (loading()) {
      <div
        [class]="layout() === 'horizontal' ? 'flex gap-6 overflow-x-auto py-2' : 'space-y-6'"
        aria-busy="true"
      >
        @for (_ of skeletonItems(); track $index) {
          <div [class]="layout() === 'horizontal' ? 'min-w-64' : 'flex gap-4'">
            @if (layout() === 'vertical') {
              <ui-skeleton variant="circular" width="2.25rem" height="2.25rem" />
            }
            <div class="min-w-0 flex-1 space-y-2">
              <ui-skeleton height="0.875rem" width="45%" />
              <ui-skeleton height="1.25rem" width="80%" />
              <ui-skeleton height="0.875rem" width="65%" />
            </div>
          </div>
        }
      </div>
    } @else if (items().length === 0) {
      <p class="py-8 text-center text-sm text-muted" role="status">{{ emptyMessage() }}</p>
    } @else {
      <ol
        [class]="
          layout() === 'horizontal'
            ? 'flex min-w-max gap-8 overflow-x-auto px-1 py-2'
            : 'relative space-y-0'
        "
        [attr.aria-label]="ariaLabel() || null"
      >
        @for (item of items(); track item.id; let last = $last) {
          <li
            [class]="
              layout() === 'horizontal'
                ? 'relative min-w-64 max-w-72 pb-2 pr-4'
                : 'relative flex gap-4 pb-8 last:pb-0'
            "
          >
            @if (layout() === 'vertical') {
              @if (!last) {
                <span
                  aria-hidden="true"
                  class="absolute bottom-0 left-[1.125rem] top-10 w-px bg-default"
                ></span>
              }
            } @else {
              @if (!last) {
                <span
                  aria-hidden="true"
                  class="absolute left-10 right-[-2rem] top-[1.125rem] h-px bg-default"
                ></span>
              }
            }

            <div
              [class]="
                layout() === 'horizontal'
                  ? 'relative z-10 flex items-center'
                  : 'relative z-10 shrink-0'
              "
            >
              @if (item.avatarName) {
                <ui-avatar [name]="item.avatarName" [color]="item.avatarColor" size="md" />
              } @else if (item.icon) {
                <span [class]="markerClasses(item.status)">
                  <ui-icon [name]="item.icon" [size]="16" [strokeWidth]="2" aria-hidden="true" />
                </span>
              } @else {
                <span [class]="markerClasses(item.status)" aria-hidden="true">
                  <span class="size-2 rounded-full bg-current"></span>
                </span>
              }
            </div>

            <div [class]="layout() === 'horizontal' ? 'mt-4' : 'min-w-0 flex-1 pt-0.5'">
              <div class="flex flex-wrap items-start justify-between gap-2">
                <h3 class="text-sm font-semibold text-fg">{{ item.title }}</h3>
                @if (item.time) {
                  <time class="text-xs text-muted">{{ item.time }}</time>
                }
              </div>
              @if (item.status && item.status !== 'default') {
                <ui-badge [variant]="badgeVariant(item.status)" class="mt-2 block w-fit">
                  {{ statusLabel(item.status) }}
                </ui-badge>
              }
              @if (item.description) {
                <p class="mt-2 text-sm leading-relaxed text-muted">{{ item.description }}</p>
              }
            </div>
          </li>
        }
      </ol>
    }
  `,
})
export class TimelineComponent {
  readonly items = input<TimelineItem[]>([]);
  readonly layout = input<TimelineLayout>('vertical');
  readonly loading = input(false, { transform: booleanAttribute });
  readonly emptyMessage = input('No hay eventos');
  readonly ariaLabel = input('');

  protected readonly skeletonItems = computed(() => Array.from({ length: 3 }, (_, index) => index));

  protected markerClasses(status: TimelineStatus | undefined): string {
    return cn(
      'flex size-9 items-center justify-center rounded-full border-2 border-surface bg-surface-2 text-muted',
      status === 'brand' && 'bg-brand-500/15 text-brand-700',
      status === 'success' && 'bg-success/15 text-success-strong',
      status === 'warning' && 'bg-warning/15 text-warning-strong',
      status === 'danger' && 'bg-danger/15 text-danger-strong',
      status === 'info' && 'bg-info/15 text-info-strong',
    );
  }

  protected badgeVariant(status: TimelineStatus): BadgeVariant {
    return status === 'default' ? 'default' : status;
  }

  protected statusLabel(status: TimelineStatus): string {
    return (
      {
        default: 'Neutral',
        brand: 'Activo',
        success: 'Completado',
        warning: 'Atención',
        danger: 'Error',
        info: 'Información',
      } satisfies Record<TimelineStatus, string>
    )[status];
  }
}
