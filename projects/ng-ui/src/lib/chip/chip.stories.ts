import type { Meta, StoryObj } from '@storybook/angular-vite';
import { within, expect, userEvent } from 'storybook/test';
import { ChipComponent } from './chip.component';

const meta: Meta<ChipComponent> = {
  title: 'Display/Chip',
  parameters: {
    a11y: { test: 'error' },
  },
  component: ChipComponent,
  args: {
    label: 'Etiqueta',
    variant: 'default',
  },
  argTypes: {
    label: {
      description: 'Texto del chip.',
      control: { type: 'text' },
    },
    variant: {
      description: 'Variante del chip.',
      options: ['default', 'brand', 'success', 'warning', 'info', 'danger'],
      control: { type: 'select' },
    },
    removable: {
      description: 'Muestra un botón para quitar el chip y habilita el evento `removed`.',
      control: { type: 'boolean' },
    },
    showIcon: {
      description: 'Muestra un punto de color decorativo.',
      control: { type: 'boolean' },
    },
    disabled: {
      description: 'Atenúa el chip y deshabilita su botón de cierre.',
      control: { type: 'boolean' },
    },
    removeLabel: {
      description: 'Etiqueta accesible del botón de cierre; por defecto se compone con el texto.',
      control: { type: 'text' },
    },
  },
  render: (args) => ({
    props: args,
    template: `<ui-chip [label]="label" [variant]="variant" [removable]="removable" [showIcon]="showIcon" [disabled]="disabled" [removeLabel]="removeLabel" />`,
  }),
};

export default meta;
type Story = StoryObj<ChipComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement).getByText('Etiqueta');
    await expect(chip).toBeInTheDocument();
  },
};

export const Variants: Story = {
  args: {
    variant: 'brand',
  },
};

export const Removable: Story = {
  args: { removable: true },
  play: async ({ canvasElement }) => {
    const removeBtn = within(canvasElement).getByRole('button', { name: /Quitar Etiqueta/ });
    await expect(removeBtn).toBeInTheDocument();
    await userEvent.click(removeBtn);
  },
};

export const WithIcon: Story = {
  args: { showIcon: true },
};

export const Disabled: Story = {
  args: { removable: true, disabled: true },
  play: async ({ canvasElement }) => {
    const removeBtn = within(canvasElement).getByRole('button', { name: /Quitar Etiqueta/ });
    await expect(removeBtn).toBeDisabled();
  },
};
