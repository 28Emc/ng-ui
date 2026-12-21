import { TestBed } from '@angular/core/testing';
import { LocaleService, UI_STRINGS } from './locale.service';

describe('LocaleService', () => {
  let service: LocaleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocaleService);
  });

  it('detects the date pattern from the locale', () => {
    expect(service.datePattern('es-PE')).toBe('dd/MM/yyyy');
    expect(service.datePattern('en-US')).toBe('MM/dd/yyyy');
    expect(service.datePattern('ja-JP')).toBe('yyyy/MM/dd');
  });

  it('honours an explicit custom format over the locale', () => {
    expect(service.datePattern('en-US', 'dd-MM-yyyy')).toBe('dd/MM/yyyy');
    expect(service.datePattern('es-PE', 'MM/dd/yyyy')).toBe('MM/dd/yyyy');
    expect(service.datePattern('es-PE', 'yyyy-MM-dd')).toBe('yyyy/MM/dd');
  });

  it('falls back to system locale format for an unknown locale', () => {
    // On CI (en-US system), unknown locale falls back to MM/dd/yyyy
    // In local es-PE environments it would be dd/MM/yyyy
    const pattern = service.datePattern('not-a-locale');
    expect(['dd/MM/yyyy', 'MM/dd/yyyy']).toContain(pattern);
  });

  it('returns localized month names capitalized', () => {
    expect(service.monthNames('es-PE')).toEqual([
      'Enero',
      'Febrero',
      'Marzo',
      'Abril',
      'Mayo',
      'Junio',
      'Julio',
      'Agosto',
      'Septiembre',
      'Octubre',
      'Noviembre',
      'Diciembre',
    ]);
    expect(service.monthNames('en-US')[0]).toBe('January');
    expect(service.monthNames('en-US')[7]).toBe('August');
  });

  it('returns Monday-first weekday labels', () => {
    expect(service.weekdayLabels('es-PE')).toEqual(['L', 'M', 'X', 'J', 'V', 'S', 'D']);
    expect(service.weekdayLabels('en-US').length).toBe(7);
  });

  it('translates UI strings with a language fallback', () => {
    expect(service.translate('selectDate', 'es-PE')).toBe('Seleccionar fecha');
    expect(service.translate('today', 'en-US')).toBe('Today');
    expect(service.translate('clear', 'fr-FR')).toBe('Limpiar');
  });

  it('translates command palette labels in Spanish and English', () => {
    expect(service.translate('commandPaletteTitle', 'es-PE')).toBe('Paleta de comandos');
    expect(service.translate('commandPalettePlaceholder', 'en-US')).toBe('Type to search...');
    expect(service.translate('commandPaletteNoResults', 'es-PE')).toBe(
      'No se encontraron comandos',
    );
  });

  it('translates data table labels in Spanish and English', () => {
    expect(service.translate('dataTableFilter', 'es-PE')).toBe('Filtrar datos');
    expect(service.translate('dataTableSelectAll', 'en-US')).toBe('Select all visible rows');
    expect(service.translate('dataTableNoResults', 'es-PE')).toBe(
      'No hay resultados para el filtro',
    );
  });

  it('has complete and matching Spanish and English UI string keys', () => {
    const spanishKeys = Object.keys(UI_STRINGS['es']).sort();
    const englishKeys = Object.keys(UI_STRINGS['en']).sort();
    expect(englishKeys).toEqual(spanishKeys);
    for (const key of spanishKeys as Array<keyof (typeof UI_STRINGS)['es']>) {
      expect(UI_STRINGS['es'][key]).toBeTruthy();
      expect(UI_STRINGS['en'][key]).toBeTruthy();
    }
  });
});
