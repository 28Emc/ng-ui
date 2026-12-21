import type { Meta, StoryObj } from '@storybook/angular-vite';
import { BottomSheetComponent } from './bottom-sheet.component';

const meta: Meta<BottomSheetComponent> = {
  title: 'Overlays/Bottom Sheet',
  component: BottomSheetComponent,
  parameters: { a11y: { test: 'error' } },
  args: { open: true, title: 'Opciones', subtitle: 'Acciones disponibles', size: 'default' },
  render: (args) => ({
    props: args,
    template: `
      <ui-bottom-sheet [open]="open" [title]="title" [subtitle]="subtitle" [size]="size">
        <p class="text-sm text-muted">Contenido del bottom sheet.</p>
      </ui-bottom-sheet>
    `,
  }),
};

export default meta;
type Story = StoryObj<BottomSheetComponent>;

export const Default: Story = {};
