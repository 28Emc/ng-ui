import type { Meta, StoryObj } from '@storybook/angular-vite';
import { within, expect } from 'storybook/test';
import { SliderComponent } from './slider.component';

const meta: Meta<SliderComponent> = {
  title: 'Inputs/Slider',
  parameters: {
    a11y: { test: 'error' },
  },
  component: SliderComponent,
  args: {
    value: 40,
    min: 0,
    max: 100,
    step: 1,
    size: 'md',
    invalid: false,
    disabled: false,
    ariaLabel: 'Volumen',
  },
  argTypes: {
    value: {
      description: 'Valor actual del control.',
      control: { type: 'number' },
    },
    min: {
      description: 'Valor mínimo del rango.',
      control: { type: 'number' },
    },
    max: {
      description: 'Valor máximo del rango.',
      control: { type: 'number' },
    },
    step: {
      description: 'Incremento entre valores consecutivos.',
      control: { type: 'number' },
    },
    size: {
      description: 'Grosor del riel y tamaño del pulgar.',
      options: ['sm', 'md', 'lg'],
      control: { type: 'select' },
    },
    invalid: {
      description: 'Marca el control como inválido; el riel usa el color de peligro.',
      control: { type: 'boolean' },
    },
    disabled: {
      description: 'Deshabilita el control.',
      control: { type: 'boolean' },
    },
    ariaLabel: {
      description: 'Etiqueta accesible del control.',
      control: { type: 'text' },
    },
  },
  render: (args) => ({
    props: args,
    template: `<ui-slider [value]="value" [min]="min" [max]="max" [step]="step" [size]="size" [invalid]="invalid" [disabled]="disabled" [ariaLabel]="ariaLabel" />`,
  }),
};

export default meta;
type Story = StoryObj<SliderComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole('slider');
    await expect(slider).toHaveAttribute('aria-label', 'Volumen');
    await expect(slider).toHaveAttribute('min', '0');
    await expect(slider).toHaveAttribute('max', '100');
    await expect(slider).toHaveValue('40');
  },
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-6 p-4">
        <ui-slider size="sm" [value]="20" ariaLabel="Pequeño" />
        <ui-slider size="md" [value]="50" ariaLabel="Mediano" />
        <ui-slider size="lg" [value]="80" ariaLabel="Grande" />
      </div>
    `,
  }),
};

export const Invalid: Story = {
  args: { invalid: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};
