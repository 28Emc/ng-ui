import type { Meta, StoryObj } from '@storybook/angular-vite';
import { within, expect } from 'storybook/test';
import { DividerComponent } from './divider.component';

const meta: Meta<DividerComponent> = {
  title: 'Layout/Divider',
  parameters: {
    a11y: { test: 'error' },
  },
  component: DividerComponent,
  args: {
    orientation: 'horizontal',
  },
  argTypes: {
    orientation: {
      description: 'Dirección del separador.',
      options: ['horizontal', 'vertical'],
      control: { type: 'select' },
    },
    label: {
      description: 'Texto centrado sobre la línea (sólo horizontal).',
      control: { type: 'text' },
    },
    ariaLabel: {
      description: 'Etiqueta accesible del separador.',
      control: { type: 'text' },
    },
  },
  render: (args) => ({
    props: args,
    template: `<ui-divider [orientation]="orientation" [label]="label" [ariaLabel]="ariaLabel" />`,
  }),
};

export default meta;
type Story = StoryObj<DividerComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const separator = within(canvasElement).getByRole('separator');
    await expect(separator).toHaveAttribute('aria-orientation', 'horizontal');
  },
};

export const WithLabel: Story = {
  args: { label: 'o' },
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => ({
    props: args,
    template: `
      <div class="flex h-24 items-center gap-4">
        <span>Antes</span>
        <ui-divider orientation="vertical" />
        <span>Después</span>
      </div>
    `,
  }),
};

export const InContext: Story = {
  render: () => ({
    template: `
      <div class="space-y-4">
        <p class="text-sm text-fg">Contenido de la primera sección.</p>
        <ui-divider />
        <p class="text-sm text-fg">Contenido de la segunda sección.</p>
        <ui-divider label="o" />
        <p class="text-sm text-fg">Contenido de la tercera sección.</p>
      </div>
    `,
  }),
};
