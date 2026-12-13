import { Component, computed, input } from '@angular/core';
import { cn } from '../utils/cn';

export type KeyboardVariant = 'default' | 'letter' | 'modifier' | 'action' | 'delete';

const BASE_CLASSES =
  'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 font-mono text-xs font-medium';

const VARIANT_CLASSES: Record<KeyboardVariant, string> = {
  default: 'bg-surface-2 text-fg',
  letter: 'bg-surface-2 text-fg',
  modifier: 'bg-brand-500/10 text-brand-700 dark:text-brand-300',
  action: 'bg-info/10 text-info-strong',
  delete: 'bg-danger/10 text-danger-strong',
};

const MODIFIER_KEYS = new Set(['Meta', 'Control', 'Alt', 'Shift']);
const DELETE_KEYS = new Set(['Delete', 'Backspace']);
const LETTER_KEYS = new Set(['Tab', 'CapsLock']);

@Component({
  selector: 'ui-kbd',
  standalone: true,
  template: `<kbd [class]="classes()">{{ label() }}</kbd>`,
  styles: [
    `
      :host {
        display: inline-flex;
      }
    `,
  ],
})
export class KbdComponent {
  readonly label = input<string>('');
  readonly key = input<string>('');
  readonly variant = input<KeyboardVariant | null>(null);

  protected readonly resolvedVariant = computed<KeyboardVariant>(() => {
    const explicit = this.variant();
    if (explicit) {
      return explicit;
    }
    const key = this.key();
    if (MODIFIER_KEYS.has(key)) {
      return 'modifier';
    }
    if (DELETE_KEYS.has(key)) {
      return 'delete';
    }
    if (key === 'Space') {
      return 'action';
    }
    if (LETTER_KEYS.has(key) || /^[A-Z]$/.test(key)) {
      return 'letter';
    }
    return 'default';
  });

  protected readonly classes = computed(() =>
    cn(BASE_CLASSES, VARIANT_CLASSES[this.resolvedVariant()]),
  );
}
