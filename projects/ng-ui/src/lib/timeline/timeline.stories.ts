import type { Meta, StoryObj } from '@storybook/angular-vite';
import { TimelineComponent, type TimelineItem } from './timeline.component';

const items: TimelineItem[] = [
  {
    id: 1,
    title: 'Pedido recibido',
    description: 'El pedido fue registrado.',
    time: '09:10',
    status: 'success',
  },
  {
    id: 2,
    title: 'Paquete enviado',
    description: 'Ana Torres confirmó la salida.',
    time: '10:30',
    status: 'brand',
    avatarName: 'Ana Torres',
  },
  { id: 3, title: 'Entrega completada', time: '14:05', status: 'info', icon: 'check-circle' },
];

const meta: Meta<TimelineComponent> = {
  title: 'Data Display/Timeline',
  component: TimelineComponent,
  parameters: { a11y: { test: 'error' } },
  args: { items, ariaLabel: 'Actividad del pedido' },
};

export default meta;
type Story = StoryObj<TimelineComponent>;

export const Vertical: Story = {};

export const Horizontal: Story = {
  args: { layout: 'horizontal' },
};

export const Loading: Story = {
  args: { loading: true },
};
