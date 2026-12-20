import type { Meta, StoryObj } from '@storybook/angular-vite';
import { AppShellComponent } from './app-shell.component';

const meta: Meta<AppShellComponent> = {
  title: 'Navigation/App Shell',
  component: AppShellComponent,
  parameters: { a11y: { test: 'error' } },
  render: () => ({
    template: `
      <ui-app-shell>
        <header appNavbar class="flex h-16 items-center border-b border-default px-6">Administración</header>
        <nav appSidebar aria-label="Secciones" class="p-3">Panel</nav>
        <p>Contenido principal</p>
      </ui-app-shell>
    `,
  }),
};

export default meta;
type Story = StoryObj<AppShellComponent>;

export const Default: Story = {};
