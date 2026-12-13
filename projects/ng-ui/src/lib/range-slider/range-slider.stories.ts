import type { Meta, StoryObj } from '@storybook/angular-vite';
import { within, expect } from 'storybook/test';
import { RangeSliderComponent } from './range-slider.component';

const meta: Meta<RangeSliderComponent> = {
  title: 'Inputs/Range Slider',
  parameters: {
    a11y: { test: 'error' },
  },
  component: RangeSliderComponent,
  args: {
    value: [30, 70],
    min: 0,
    max: 100,
    step: 1,
    size: 'md',
    invalid: false,
    disabled: false,
    ariaLabel: 'Rango de precio',
  },
  argTypes: {
    value: {
      description: 'Par `[inicio, fin]` del rango.',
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
      description: 'Grosor del riel y tamaño de los pulgares.',
      options: ['sm', 'md', 'lg'],
      control: { type: 'select' },
    },
    invalid: {
      description: 'Marca el control como inválido; el riel usa el color de peligro.',
      control: { type: 'boolean' },
    },
    disabled: {
      description: 'Deshabilita ambos pulgares.',
      control: { type: 'boolean' },
    },
    ariaLabel: {
      description: 'Etiqueta accesible del grupo de controles.',
      control: { type: 'text' },
    },
  },
  render: (args) => ({
    props: args,
    template: `<ui-range-slider [value]="value" [min]="min" [max]="max" [step]="step" [size]="size" [invalid]="invalid" [disabled]="disabled" [ariaLabel]="ariaLabel" />`,
  }),
};

export default meta;
type Story = StoryObj<RangeSliderComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('group');
    await expect(group).toHaveAttribute('aria-label', 'Rango de precio');

    const sliders = within(canvasElement).getAllByRole('slider');
    await expect(sliders).toHaveLength(2);
    await expect(sliders[0]).toHaveValue('30');
    await expect(sliders[1]).toHaveValue('70');
  },
};

export const Sizes: Story = {
  render: () => ({
    props: { small: [20, 60], medium: [20, 60], large: [20, 60] },
    template: `
      <div class="flex flex-col gap-6 p-4">
        <ui-range-slider size="sm" [value]="small" ariaLabel="Rango pequeño" />
        <ui-range-slider size="md" [value]="medium" ariaLabel="Rango mediano" />
        <ui-range-slider size="lg" [value]="large" ariaLabel="Rango grande" />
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
