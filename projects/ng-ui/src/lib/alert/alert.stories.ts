import type { Meta, StoryObj } from '@storybook/angular-vite';
import { within, expect, userEvent, waitFor } from 'storybook/test';
import { AlertComponent } from './alert.component';

const meta: Meta<AlertComponent> = {
  title: 'Feedback/Alert',
  parameters: {
    a11y: { test: 'error' },
  },
  component: AlertComponent,
  args: {
    variant: 'info',
    title: 'Aviso',
    dismissible: false,
  },
  argTypes: {
    variant: {
      description: 'Tono semántico del aviso.',
      options: ['info', 'success', 'warning', 'danger'],
      control: { type: 'select' },
    },
    title: {
      description: 'Título opcional.',
      control: { type: 'text' },
    },
    dismissible: {
      description: 'Muestra un botón para cerrar el aviso.',
      control: { type: 'boolean' },
    },
    closeLabel: {
      description: 'Etiqueta accesible del botón de cierre.',
      control: { type: 'text' },
    },
  },
  render: (args) => ({
    props: args,
    template: `<ui-alert [variant]="variant" [title]="title" [dismissible]="dismissible" [closeLabel]="closeLabel">
      <p>El proceso terminó correctamente.</p>
    </ui-alert>`,
  }),
};

export default meta;
type Story = StoryObj<AlertComponent>;

export const Info: Story = {};

export const Success: Story = {
  args: { variant: 'success', title: 'Guardado' },
};

export const Warning: Story = {
  args: { variant: 'warning', title: 'Revisa la información' },
};

export const Danger: Story = {
  args: { variant: 'danger', title: 'Error' },
};

export const Dismissible: Story = {
  args: { dismissible: true },
  play: async ({ canvasElement }) => {
    const alert = within(canvasElement).getByRole('status');
    await expect(alert).toBeInTheDocument();

    const close = within(alert).getByRole('button');
    await userEvent.click(close);

    await waitFor(() => {
      expect(within(canvasElement).queryByRole('status')).not.toBeInTheDocument();
    });
  },
};
