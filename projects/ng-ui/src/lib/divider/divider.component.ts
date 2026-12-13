import { Component, computed, input } from '@angular/core';

export type DividerOrientation = 'horizontal' | 'vertical';

@Component({
  selector: 'ui-divider',
  standalone: true,
  template: `
    <div
      [class]="classes()"
      role="separator"
      [attr.aria-orientation]="orientation()"
      [attr.aria-label]="ariaLabel() || null"
    >
      @if (showsLabel()) {
        <span class="line" aria-hidden="true"></span>
        <span class="label">{{ label() }}</span>
        <span class="line" aria-hidden="true"></span>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      :host(.is-vertical) {
        display: inline-flex;
        align-self: stretch;
      }

      .divider {
        --divider-color: var(--color-default);
        color: var(--color-muted);
      }

      .divider.is-horizontal {
        width: 100%;
        border-top: 1px solid var(--divider-color);
      }

      .divider.is-horizontal.has-label {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        border-top: none;
      }

      .divider.is-vertical {
        align-self: stretch;
        min-height: 1rem;
        border-left: 1px solid var(--divider-color);
      }

      .line {
        flex: 1;
        height: 0;
        border-top: 1px solid var(--divider-color);
      }

      .label {
        flex-shrink: 0;
        font-size: 0.75rem;
        font-weight: 500;
        line-height: 1;
        color: var(--color-muted);
      }
    `,
  ],
  host: {
    '[class.is-vertical]': "orientation() === 'vertical'",
  },
})
export class DividerComponent {
  readonly orientation = input<DividerOrientation>('horizontal');
  readonly label = input<string>();
  readonly ariaLabel = input<string>();

  protected readonly showsLabel = computed(
    () => this.orientation() === 'horizontal' && !!this.label(),
  );

  protected readonly classes = computed(() => {
    const parts = ['divider', `is-${this.orientation()}`];
    if (this.showsLabel()) {
      parts.push('has-label');
    }
    return parts.join(' ');
  });
}
