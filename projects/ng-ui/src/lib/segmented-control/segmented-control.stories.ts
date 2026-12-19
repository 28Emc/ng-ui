import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';
import { SegmentedControlComponent } from './segmented-control.component';

const meta: Meta<SegmentedControlComponent> = {
  title: 'Selection/Segmented Control',
  component: SegmentedControlComponent,
  parameters: { a11y: { test: 'error' } },
  args: {
    options: [
      { value: 'list', label: 'Lista' },
      { value: 'grid', label: 'Cuadrícula' },
      { value: 'table', label: 'Tabla', disabled: true },
    ],
    value: 'list',
    ariaLabel: 'Vista',
  },
};

export default meta;
type Story = StoryObj<SegmentedControlComponent>;

export const Default: Story = {};

export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = canvas.getByRole('radio', { name: 'Cuadrícula' });
    grid.focus();
    await userEvent.keyboard('{Enter}');
    await expect(grid).toHaveAttribute('aria-checked', 'true');
  },
};
