import { rankCommands, type UiCommandPaletteCommand } from './command-palette.utils';

const COMMANDS: UiCommandPaletteCommand[] = [
  {
    id: 'exact',
    label: 'Configuración del perfil',
    group: 'Cuenta',
  },
  {
    id: 'fuzzy',
    label: 'Abrir preferencias',
    keywords: ['c o n f i g u r a c i o n'],
  },
  {
    id: 'metadata',
    label: 'Crear documento',
    description: 'Abrir un documento nuevo',
    group: 'Archivo',
    keywords: ['new', 'file'],
  },
];

describe('rankCommands', () => {
  it('ranks contiguous accent-insensitive matches ahead of fuzzy matches', () => {
    expect(rankCommands(COMMANDS, 'configuracion').map((command) => command.id)).toEqual([
      'exact',
      'fuzzy',
    ]);
  });

  it('searches metadata fields and preserves source order for equal scores', () => {
    expect(rankCommands(COMMANDS, 'archivo').map((command) => command.id)).toEqual(['metadata']);
    expect(rankCommands(COMMANDS, 'new').map((command) => command.id)).toEqual(['metadata']);
    expect(rankCommands(COMMANDS, 'perfil').map((command) => command.id)).toEqual(['exact']);
    expect(
      rankCommands(
        [
          { id: 'first', label: 'Open settings' },
          { id: 'second', label: 'Open settings' },
        ],
        'settings',
      ).map((command) => command.id),
    ).toEqual(['first', 'second']);
  });

  it('returns all commands in source order for an empty query', () => {
    expect(rankCommands(COMMANDS, '  ')).toEqual(COMMANDS);
  });
});
