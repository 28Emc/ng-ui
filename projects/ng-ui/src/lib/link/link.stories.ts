import type { Meta, StoryObj } from '@storybook/angular-vite';
import { within, expect } from 'storybook/test';
import { LinkComponent } from './link.component';

const meta: Meta<LinkComponent> = {
  title: 'Navigation/Link',
  parameters: {
    a11y: { test: 'error' },
  },
  component: LinkComponent,
  args: {
    variant: 'default',
    target: '_self',
  },
  argTypes: {
    variant: {
      description: 'Variante visual del enlace.',
      options: ['default', 'primary', 'secondary', 'danger', 'link'],
      control: { type: 'select' },
    },
    url: {
      description: 'URL del enlace. Se ignora cuando se usa `routerUrl`.',
      control: { type: 'text' },
    },
    routerUrl: {
      description: 'Ruta de Angular Router; se aplica con `RouterLink`.',
      control: { type: 'text' },
    },
    target: {
      description: 'Atributo `target` del enlace.',
      options: ['_self', '_blank', '_parent', '_top'],
      control: { type: 'select' },
    },
    rel: {
      description:
        'Atributo `rel`. Por defecto se usa `noopener noreferrer` con `target="_blank"`.',
      control: { type: 'text' },
    },
    external: {
      description:
        'Marca el enlace como externo: `target="_blank"`, `rel` seguro e indicación accesible.',
      control: { type: 'boolean' },
    },
    disabled: {
      description: 'Bloquea la activación y lo saca del orden de tabulación.',
      control: { type: 'boolean' },
    },
  },
  render: (args) => ({
    props: args,
    template: `<ui-link [variant]="variant" [url]="url" [routerUrl]="routerUrl" [target]="target" [rel]="rel" [external]="external" [disabled]="disabled">Enlace</ui-link>`,
  }),
};

export default meta;
type Story = StoryObj<LinkComponent>;

export const Default: Story = {
  args: { url: '#' },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link');
    await expect(link).toBeInTheDocument();
  },
};

export const Variants: Story = {
  render: () => ({
    template: `<div class="flex flex-col gap-2">
      <ui-link url="#">Default</ui-link>
      <ui-link variant="primary" url="#">Primary</ui-link>
      <ui-link variant="secondary" url="#">Secondary</ui-link>
      <ui-link variant="danger" url="#">Danger</ui-link>
      <ui-link variant="link" url="#">Link</ui-link>
    </div>`,
  }),
};

export const WithUrl: Story = {
  args: { url: 'https://example.com' },
};

export const External: Story = {
  args: { url: 'https://example.com', external: true },
};

export const Disabled: Story = {
  args: { url: 'https://example.com', disabled: true },
};
