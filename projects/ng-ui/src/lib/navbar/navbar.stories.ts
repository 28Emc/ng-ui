import type { Meta, StoryObj } from '@storybook/angular-vite';
import { NavbarComponent } from './navbar.component';

const meta: Meta<NavbarComponent> = {
  title: 'Navigation/Navbar',
  component: NavbarComponent,
  parameters: { a11y: { test: 'error' } },
  args: { title: 'Administración', sticky: true },
  render: (args) => ({
    props: args,
    template: `
      <ui-navbar [title]="title" [sticky]="sticky">
        <button navbarStart type="button" class="rounded-md border border-default px-3 py-1.5">Inicio</button>
        <button navbarEnd type="button" class="rounded-md border border-default px-3 py-1.5">Perfil</button>
      </ui-navbar>
    `,
  }),
};

export default meta;
type Story = StoryObj<NavbarComponent>;

export const Default: Story = {};
