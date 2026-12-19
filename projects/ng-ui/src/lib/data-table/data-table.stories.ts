import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DataTableComponent, type DataTableColumn } from './data-table.component';

interface DemoRow {
  id: number;
  name: string;
  role: string;
  score: number;
}

const columns: DataTableColumn<DemoRow>[] = [
  { key: 'name', label: 'Nombre', sortable: true },
  { key: 'role', label: 'Rol', filterable: true },
  { key: 'score', label: 'Puntaje', sortable: true, align: 'right' },
];

const data: DemoRow[] = Array.from({ length: 18 }, (_, index) => ({
  id: index + 1,
  name: `Persona ${index + 1}`,
  role: index % 2 === 0 ? 'Admin' : 'Editor',
  score: (index * 7) % 18,
}));

const meta: Meta<DataTableComponent<DemoRow>> = {
  title: 'Data Display/Data Table',
  component: DataTableComponent<DemoRow>,
  parameters: { a11y: { test: 'error' } },
  args: { columns, data, pageSize: 5, selectable: true },
};

export default meta;
type Story = StoryObj<DataTableComponent<DemoRow>>;

export const Default: Story = {};

export const Loading: Story = {
  args: { loading: true },
};

export const Empty: Story = {
  args: { data: [] },
};
