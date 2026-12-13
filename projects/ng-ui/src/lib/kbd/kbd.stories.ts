import type { Meta, StoryObj } from '@storybook/angular-vite';
import { within, expect } from 'storybook/test';
import { KbdComponent } from './kbd.component';

const meta: Meta<KbdComponent> = {
  title: 'Display/Kbd',
  parameters: {
    a11y: { test: 'error' },
  },
  component: KbdComponent,
  args: {
    label: 'Esc',
    key: 'Escape',
  },
  argTypes: {
    label: {
      description: 'Texto visible de la tecla.',
      control: { type: 'text' },
    },
    key: {
      description:
        'Nombre de la tecla (`KeyboardEvent.key`) usado para derivar la variante visual.',
      control: { type: 'text' },
    },
    variant: {
      description: 'Fuerza la variante visual en lugar de derivarla de `key`.',
      options: [null, 'default', 'letter', 'modifier', 'action', 'delete'],
      control: { type: 'select' },
    },
  },
  render: (args) => ({
    props: args,
    template: `<ui-kbd [label]="label" [key]="key" [variant]="variant" />`,
  }),
};

export default meta;
type Story = StoryObj<KbdComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const key = within(canvasElement).getByText('Esc');
    await expect(key.tagName).toBe('KBD');
  },
};

export const Modifier: Story = {
  args: { label: 'Shift', key: 'Shift' },
};

export const Action: Story = {
  args: { label: 'Enter', key: 'Enter' },
};

export const Delete: Story = {
  args: { label: 'Supr', key: 'Delete' },
};

export const Letter: Story = {
  args: { label: 'K', key: 'K' },
};

export const Combination: Story = {
  render: () => ({
    template: `<span class="inline-flex items-center gap-1">
      <ui-kbd label="Ctrl" key="Control" />
      <span aria-hidden="true">+</span>
      <ui-kbd label="K" key="K" />
    </span>`,
  }),
};
