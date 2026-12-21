import { Injectable, LOCALE_ID, inject } from '@angular/core';
import type { DateFormatPattern } from '../datepicker/date-utils';

export type UiStringKey =
  | 'selectDate'
  | 'prevMonth'
  | 'nextMonth'
  | 'today'
  | 'noDate'
  | 'selectRange'
  | 'toggleRange'
  | 'noRange'
  | 'clear'
  | 'years'
  | 'close'
  | 'skipToContent'
  | 'rangeStart'
  | 'rangeEnd'
  | 'remove'
  | 'opensInNewTab'
  | 'timepickerSelectHour'
  | 'timepickerToggleHour'
  | 'comboboxToggleOptions'
  | 'multiselectToggleOptions'
  | 'noResults'
  | 'breadcrumbMore'
  | 'otpPosition'
  | 'passwordShow'
  | 'passwordHide'
  | 'passwordStrengthLabel'
  | 'passwordCriteriaLength'
  | 'passwordCriteriaLowercase'
  | 'passwordCriteriaUppercase'
  | 'passwordCriteriaDigit'
  | 'passwordCriteriaSymbol'
  | 'passwordLevelEmpty'
  | 'passwordLevelWeak'
  | 'passwordLevelFair'
  | 'passwordLevelGood'
  | 'passwordLevelStrong'
  | 'fileRejectType'
  | 'fileRejectSize'
  | 'fileRejectMaxFiles'
  | 'fileRejected'
  | 'fileRejectedMany'
  | 'fileRejectedTitle'
  | 'fileMaxSize'
  | 'fileReorder'
  | 'tagEmpty'
  | 'tagExists'
  | 'tagMax'
  | 'previousPage'
  | 'nextPage'
  | 'paginationInfo'
  | 'fileStatusReady'
  | 'fileStatusError'
  | 'fileStatusPending'
  | 'colorPickerOpen'
  | 'colorPickerHue'
  | 'colorPickerSaturation'
  | 'colorPickerLightness'
  | 'colorPickerAlpha'
  | 'colorPickerValue'
  | 'colorPickerPresets'
  | 'commandPaletteTitle'
  | 'commandPaletteSearch'
  | 'commandPalettePlaceholder'
  | 'commandPaletteResults'
  | 'commandPaletteOther'
  | 'commandPaletteNoResults'
  | 'commandPaletteNavigate'
  | 'commandPaletteSelect'
  | 'dataTableFilter'
  | 'dataTableSelectAll'
  | 'dataTableSelectRow'
  | 'dataTableLoading'
  | 'dataTableEmpty'
  | 'dataTableNoResults'
  | 'carouselLabel'
  | 'carouselPrevious'
  | 'carouselNext'
  | 'carouselGoTo'
  | 'carouselPosition'
  | 'sidebarExpand'
  | 'sidebarCollapse';

const DEFAULT_LOCALE = 'es-PE';
const MONDAY_2026 = new Date(2026, 7, 3);

const FALLBACK_MONTH_NAMES = [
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
];

const FALLBACK_WEEKDAY_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export const UI_STRINGS: Record<string, Record<UiStringKey, string>> = {
  es: {
    selectDate: 'Seleccionar fecha',
    prevMonth: 'Mes anterior',
    nextMonth: 'Mes siguiente',
    today: 'Hoy',
    noDate: 'Sin fecha',
    selectRange: 'Seleccionar rango de fechas',
    toggleRange: 'Alternar rango de fechas',
    noRange: 'Sin rango',
    clear: 'Limpiar',
    years: 'Años',
    close: 'Cerrar',
    skipToContent: 'Saltar al contenido',
    rangeStart: 'Valor mínimo',
    rangeEnd: 'Valor máximo',
    remove: 'Quitar',
    opensInNewTab: 'Abre en una pestaña nueva',
    timepickerSelectHour: 'Seleccionar hora',
    timepickerToggleHour: 'Alternar hora',
    comboboxToggleOptions: 'Alternar opciones',
    multiselectToggleOptions: 'Alternar opciones',
    noResults: 'Sin resultados',
    breadcrumbMore: 'Ver más niveles',
    otpPosition: '{label}, posición {position}',
    passwordShow: 'Mostrar contraseña',
    passwordHide: 'Ocultar contraseña',
    passwordStrengthLabel: 'Fortaleza de la contraseña',
    passwordCriteriaLength: '8 caracteres o más',
    passwordCriteriaLowercase: 'Una letra minúscula',
    passwordCriteriaUppercase: 'Una letra mayúscula',
    passwordCriteriaDigit: 'Un número',
    passwordCriteriaSymbol: 'Un símbolo',
    passwordLevelEmpty: 'Sin contraseña',
    passwordLevelWeak: 'Débil',
    passwordLevelFair: 'Media',
    passwordLevelGood: 'Buena',
    passwordLevelStrong: 'Fuerte',
    fileRejectType: 'tipo no permitido',
    fileRejectSize: 'supera el tamaño máximo',
    fileRejectMaxFiles: 'límite de archivos alcanzado',
    fileRejected: 'No se pudo agregar "{name}": {reason}.',
    fileRejectedMany: '{count} archivos no se pudieron agregar.',
    fileRejectedTitle: 'Archivo rechazado',
    fileMaxSize: '· Máx {size}',
    fileReorder: 'Reordenar',
    tagEmpty: 'La etiqueta no puede estar vacía',
    tagExists: '"{tag}" ya existe',
    tagMax: 'Máximo {count} etiquetas',
    previousPage: 'Página anterior',
    nextPage: 'Página siguiente',
    paginationInfo: 'Mostrando {from}–{to} de {total}',
    fileStatusReady: 'Listo',
    fileStatusError: 'Error',
    fileStatusPending: 'Pendiente',
    colorPickerOpen: 'Abrir selector de color',
    colorPickerHue: 'Matiz',
    colorPickerSaturation: 'Saturación',
    colorPickerLightness: 'Luminosidad',
    colorPickerAlpha: 'Opacidad',
    colorPickerValue: 'Valor de color',
    colorPickerPresets: 'Colores predefinidos',
    commandPaletteTitle: 'Paleta de comandos',
    commandPaletteSearch: 'Buscar comandos',
    commandPalettePlaceholder: 'Escribe para buscar...',
    commandPaletteResults: 'Resultados de búsqueda',
    commandPaletteOther: 'Otros comandos',
    commandPaletteNoResults: 'No se encontraron comandos',
    commandPaletteNavigate: 'Navegar',
    commandPaletteSelect: 'Seleccionar',
    dataTableFilter: 'Filtrar datos',
    dataTableSelectAll: 'Seleccionar todas las filas visibles',
    dataTableSelectRow: 'Seleccionar fila {row}',
    dataTableLoading: 'Cargando datos',
    dataTableEmpty: 'No hay datos',
    dataTableNoResults: 'No hay resultados para el filtro',
    carouselLabel: 'Carrusel de contenido',
    carouselPrevious: 'Diapositiva anterior',
    carouselNext: 'Diapositiva siguiente',
    carouselGoTo: 'Ir a la diapositiva',
    carouselPosition: '{position} de {total}',
    sidebarExpand: 'Expandir barra lateral',
    sidebarCollapse: 'Colapsar barra lateral',
  },
  en: {
    selectDate: 'Select date',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    today: 'Today',
    noDate: 'No date',
    selectRange: 'Select date range',
    toggleRange: 'Toggle date range',
    noRange: 'No range',
    clear: 'Clear',
    years: 'Years',
    close: 'Close',
    skipToContent: 'Skip to content',
    rangeStart: 'Minimum value',
    rangeEnd: 'Maximum value',
    remove: 'Remove',
    opensInNewTab: 'Opens in a new tab',
    timepickerSelectHour: 'Select hour',
    timepickerToggleHour: 'Toggle hour',
    comboboxToggleOptions: 'Toggle options',
    multiselectToggleOptions: 'Toggle options',
    noResults: 'No results',
    breadcrumbMore: 'More levels',
    otpPosition: '{label}, position {position}',
    passwordShow: 'Show password',
    passwordHide: 'Hide password',
    passwordStrengthLabel: 'Password strength',
    passwordCriteriaLength: '8 characters or more',
    passwordCriteriaLowercase: 'One lowercase letter',
    passwordCriteriaUppercase: 'One uppercase letter',
    passwordCriteriaDigit: 'One number',
    passwordCriteriaSymbol: 'One symbol',
    passwordLevelEmpty: 'No password',
    passwordLevelWeak: 'Weak',
    passwordLevelFair: 'Fair',
    passwordLevelGood: 'Good',
    passwordLevelStrong: 'Strong',
    fileRejectType: 'type not allowed',
    fileRejectSize: 'exceeds the maximum size',
    fileRejectMaxFiles: 'file limit reached',
    fileRejected: 'Could not add "{name}": {reason}.',
    fileRejectedMany: '{count} files could not be added.',
    fileRejectedTitle: 'File rejected',
    fileMaxSize: '· Max {size}',
    fileReorder: 'Reorder',
    tagEmpty: 'The tag cannot be empty',
    tagExists: '"{tag}" already exists',
    tagMax: 'Maximum {count} tags',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    paginationInfo: 'Showing {from}–{to} of {total}',
    fileStatusReady: 'Ready',
    fileStatusError: 'Error',
    fileStatusPending: 'Pending',
    colorPickerOpen: 'Open color picker',
    colorPickerHue: 'Hue',
    colorPickerSaturation: 'Saturation',
    colorPickerLightness: 'Lightness',
    colorPickerAlpha: 'Opacity',
    colorPickerValue: 'Color value',
    colorPickerPresets: 'Preset colors',
    commandPaletteTitle: 'Command palette',
    commandPaletteSearch: 'Search commands',
    commandPalettePlaceholder: 'Type to search...',
    commandPaletteResults: 'Search results',
    commandPaletteOther: 'Other commands',
    commandPaletteNoResults: 'No commands found',
    commandPaletteNavigate: 'Navigate',
    commandPaletteSelect: 'Select',
    dataTableFilter: 'Filter data',
    dataTableSelectAll: 'Select all visible rows',
    dataTableSelectRow: 'Select row {row}',
    dataTableLoading: 'Loading data',
    dataTableEmpty: 'No data',
    dataTableNoResults: 'No results for the filter',
    carouselLabel: 'Content carousel',
    carouselPrevious: 'Previous slide',
    carouselNext: 'Next slide',
    carouselGoTo: 'Go to slide',
    carouselPosition: '{position} of {total}',
    sidebarExpand: 'Expand sidebar',
    sidebarCollapse: 'Collapse sidebar',
  },
};

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function isSpanish(locale: string): boolean {
  return locale.split('-')[0].toLowerCase() === 'es';
}

@Injectable({ providedIn: 'root' })
export class LocaleService {
  readonly defaultLocale = inject(LOCALE_ID, { optional: true }) ?? DEFAULT_LOCALE;

  private readonly patternCache = new Map<string, DateFormatPattern>();
  private readonly monthCache = new Map<string, string[]>();
  private readonly weekdayCache = new Map<string, string[]>();

  datePattern(locale: string, customFormat?: string): DateFormatPattern {
    if (customFormat) {
      const lower = customFormat.toLowerCase();
      if (lower.startsWith('m')) return 'MM/dd/yyyy';
      if (lower.startsWith('y')) return 'yyyy/MM/dd';
      if (lower.startsWith('d')) return 'dd/MM/yyyy';
    }
    let pattern = this.patternCache.get(locale);
    if (pattern) {
      return pattern;
    }
    try {
      new Intl.Locale(locale);
      const formatter = new Intl.DateTimeFormat(locale);
      const order = formatter
        .formatToParts(new Date(2026, 11, 31))
        .filter((p) => p.type === 'day' || p.type === 'month' || p.type === 'year')
        .map((p) => p.type);
      if (order[0] === 'month' && order[1] === 'day') {
        pattern = 'MM/dd/yyyy';
      } else if (order[0] === 'year') {
        pattern = 'yyyy/MM/dd';
      } else {
        pattern = 'dd/MM/yyyy';
      }
    } catch {
      pattern = 'dd/MM/yyyy';
    }
    this.patternCache.set(locale, pattern);
    return pattern;
  }

  monthNames(locale: string): string[] {
    if (isSpanish(locale)) {
      return FALLBACK_MONTH_NAMES;
    }
    let names = this.monthCache.get(locale);
    if (names) {
      return names;
    }
    try {
      const formatter = new Intl.DateTimeFormat(locale, { month: 'long' });
      names = Array.from({ length: 12 }, (_, i) =>
        capitalize(formatter.format(new Date(2026, i, 15))),
      );
    } catch {
      names = FALLBACK_MONTH_NAMES;
    }
    this.monthCache.set(locale, names);
    return names;
  }

  weekdayLabels(locale: string): string[] {
    if (isSpanish(locale)) {
      return FALLBACK_WEEKDAY_LABELS;
    }
    let labels = this.weekdayCache.get(locale);
    if (labels) {
      return labels;
    }
    try {
      const formatter = new Intl.DateTimeFormat(locale, { weekday: 'narrow' });
      labels = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(MONDAY_2026);
        date.setDate(MONDAY_2026.getDate() + i);
        return formatter.format(date);
      });
    } catch {
      labels = FALLBACK_WEEKDAY_LABELS;
    }
    this.weekdayCache.set(locale, labels);
    return labels;
  }

  translate(
    key: UiStringKey,
    localeOrParams?: string | Record<string, string | number>,
    params?: Record<string, string | number>,
  ): string {
    const locale = typeof localeOrParams === 'string' ? localeOrParams : this.defaultLocale;
    const resolvedParams = typeof localeOrParams === 'object' ? localeOrParams : params;
    const language = locale.split('-')[0].toLowerCase();
    const template = UI_STRINGS[language]?.[key] ?? UI_STRINGS['es']![key]!;
    if (!resolvedParams) {
      return template;
    }
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in resolvedParams ? String(resolvedParams[name]) : match,
    );
  }
}
