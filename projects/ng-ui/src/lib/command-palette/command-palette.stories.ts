import type { Meta, StoryObj } from '@storybook/angular-vite';
import { within, expect, userEvent, waitFor } from 'storybook/test';
import { CommandPaletteComponent, UiCommandPaletteCommand } from './command-palette.component';

const COMMANDS: UiCommandPaletteCommand[] = [
  {
    id: 'new-document',
    label: 'Crear documento',
    description: 'Inicia un documento nuevo',
    group: 'Espacio de trabajo',
    keywords: ['nuevo', 'archivo'],
    shortcut: 'Ctrl+N',
  },
  {
    id: 'search-docs',
    label: 'Buscar en documentación',
    description: 'Explora guías y referencias',
    group: 'Ayuda',
    keywords: ['docs', 'guías'],
    shortcut: 'Ctrl+/',
  },
  {
    id: 'profile-settings',
    label: 'Preferencias de cuenta',
    description: 'Actualiza tu perfil',
    group: 'Cuenta',
    keywords: ['perfil', 'configuration'],
  },
];

const meta: Meta<CommandPaletteComponent> = {
  title: 'Navigation/Command Palette',
  parameters: {
    a11y: { test: 'error' },
  },
  component: CommandPaletteComponent,
  args: {
    commands: COMMANDS,
  },
  argTypes: {
    commands: {
      description:
        'Acciones disponibles. Cada comando necesita un `id` estable y una etiqueta visible.',
      control: { type: 'object' },
    },
    open: {
      description: 'Estado controlable del diálogo.',
      control: { type: 'boolean' },
    },
  },
  render: (args) => ({
    props: { commands: args.commands, open: false },
    template: `
      <div class="grid min-h-64 place-items-center">
        <button
          type="button"
          class="rounded-lg border border-default bg-surface px-4 py-2 text-sm text-fg shadow-soft hover:bg-surface-2"
          (click)="open = true"
        >
          Abrir acciones
        </button>
        <ui-command-palette [commands]="commands" [(open)]="open" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<CommandPaletteComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Abrir acciones' }));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog', {
      name: 'Command palette',
    });
    await expect(within(dialog).getByRole('combobox', { name: 'Search commands' })).toHaveFocus();
    await waitFor(() =>
      expect(within(dialog).getByRole('option', { name: /Crear documento/ })).toBeVisible(),
    );
  },
};

export const KeyboardSearch: Story = {
  play: async ({ canvasElement }) => {
    const body = canvasElement.ownerDocument.body;
    await userEvent.keyboard('{Control>}k{/Control}');
    const dialog = await within(body).findByRole('dialog', { name: 'Command palette' });
    const search = within(dialog).getByRole('combobox', { name: 'Search commands' });

    await userEvent.type(search, 'docs');
    await waitFor(() =>
      expect(within(dialog).getByRole('option', { name: /Buscar en documentación/ })).toBeVisible(),
    );
    await userEvent.keyboard('{Enter}');
    await expect(within(body).queryByRole('dialog')).toBeNull();
  },
};
