import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DescriptionsComponent, type DescriptionItem } from './descriptions.component';

const items: DescriptionItem[] = [
  { label: 'Estado', value: 'En tránsito' },
  { label: 'Cliente', value: 'Ana Torres', description: 'Cuenta verificada' },
  { label: 'Referencia', value: 'PED-2048' },
  { label: 'Total', value: '$245.50 USD', span: 2 },
];

const meta: Meta<DescriptionsComponent> = {
  title: 'Data Display/Descriptions',
  component: DescriptionsComponent,
  parameters: { a11y: { test: 'error' } },
  args: { items, title: 'Pedido', subtitle: 'Información actual', columns: 2 },
};

export default meta;
type Story = StoryObj<DescriptionsComponent>;

export const Default: Story = {};

export const Borderless: Story = {
  args: { bordered: false, columns: 3 },
};
