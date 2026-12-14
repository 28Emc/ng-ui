import type { Meta, StoryObj } from '@storybook/angular-vite';
import { within, expect, userEvent, waitFor } from 'storybook/test';
import { ColorPickerComponent } from './color-picker.component';

const PRESETS = ['#0b7064', '#7c3aed', '#f59e0b', '#ef4444', '#0f172a'];

const meta: Meta<ColorPickerComponent> = {
  title: 'Inputs/Color Picker',
  parameters: {
    a11y: { test: 'error' },
  },
  component: ColorPickerComponent,
  args: {
    value: '#0b7064',
    format: 'hex',
    presets: PRESETS,
    showAlpha: false,
    invalid: false,
    disabled: false,
    ariaLabel: 'Color de marca',
  },
  argTypes: {
    value: {
      description: 'Color actual. Acepta cualquier formato que entienda `parseColor`.',
      control: { type: 'text' },
    },
    format: {
      description: 'Formato del valor emitido por el control.',
      options: ['hex', 'rgb', 'hsl'],
      control: { type: 'inline-radio' },
    },
    presets: {
      description: 'Colores sugeridos que se muestran como botones en el panel.',
      control: { type: 'object' },
    },
    showAlpha: {
      description: 'Muestra el control de opacidad y emite alfa en el valor.',
      control: { type: 'boolean' },
    },
    invalid: {
      description: 'Marca el control como inválido.',
      control: { type: 'boolean' },
    },
    disabled: {
      description: 'Deshabilita el disparador y todos los controles del panel.',
      control: { type: 'boolean' },
    },
    ariaLabel: {
      description: 'Nombre accesible del disparador. Si falta, usa el texto de `LocaleService`.',
      control: { type: 'text' },
    },
  },
  render: (args) => ({
    props: args,
    template: `<ui-color-picker
      [value]="value"
      [format]="format"
      [presets]="presets"
      [showAlpha]="showAlpha"
      [invalid]="invalid"
      [disabled]="disabled"
      [ariaLabel]="ariaLabel"
    />`,
  }),
};

export default meta;
type Story = StoryObj<ColorPickerComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Color de marca' });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toHaveTextContent('#0b7064');
  },
};

export const Panel: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Color de marca' });
    await userEvent.click(trigger);

    const dialog = await within(document.body).findByRole('dialog');
    await expect(within(dialog).getByLabelText('Hue')).toBeInTheDocument();
    await expect(within(dialog).getByLabelText('Saturation')).toBeInTheDocument();
    await expect(within(dialog).getByLabelText('Lightness')).toBeInTheDocument();
    await expect(within(dialog).getByLabelText('Color value')).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole('button', { name: '#7c3aed' }));

    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveTextContent('#7c3aed');
  },
};

export const WithAlpha: Story = {
  args: { value: '#0b706480', showAlpha: true, format: 'hex' },
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Color de marca' });
    await expect(trigger).toHaveTextContent('#0b706480');
    await userEvent.click(trigger);
    const dialog = await within(document.body).findByRole('dialog');
    await expect(within(dialog).getByLabelText('Opacity')).toBeInTheDocument();
  },
};

export const Formats: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-6 p-4">
        <ui-color-picker format="hex" value="#0b7064" ariaLabel="Formato hex" />
        <ui-color-picker format="rgb" value="#0b7064" ariaLabel="Formato rgb" />
        <ui-color-picker format="hsl" value="#0b7064" ariaLabel="Formato hsl" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Formato hex' }),
    ).toHaveTextContent('#0b7064');
    await expect(
      within(canvasElement).getByRole('button', { name: 'Formato rgb' }),
    ).toHaveTextContent('rgb(11, 112, 100)');
    await expect(
      within(canvasElement).getByRole('button', { name: 'Formato hsl' }),
    ).toHaveTextContent('hsl(173, 82%, 24%)');
  },
};

export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Color de marca' });
    await expect(trigger).toHaveAttribute('aria-invalid', 'true');
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Color de marca' });
    await expect(trigger).toBeDisabled();
  },
};
