import type { LucideIcon } from '@lucide/angular';
import type { UiIconName } from '../icon/ui-icon.component';

export interface UiCommandPaletteCommand {
  id: string;
  label: string;
  description?: string;
  group?: string;
  keywords?: string[];
  shortcut?: string;
  icon?: UiIconName | LucideIcon;
  disabled?: boolean;
}

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function subsequenceScore(query: string, candidate: string): number | null {
  if (!query) return 0;
  if (candidate.includes(query)) {
    const position = candidate.indexOf(query);
    return 100 + query.length * 4 - position;
  }

  let score = 0;
  let cursor = 0;
  let previous = -2;
  for (const character of query) {
    const position = candidate.indexOf(character, cursor);
    if (position < 0) return null;

    score += position === previous + 1 ? 6 : 1;
    if (position === 0 || /[\s\-_/.]/.test(candidate[position - 1] ?? '')) {
      score += 4;
    }
    score -= (position - cursor) * 0.1;
    cursor = position + 1;
    previous = position;
  }
  return score - candidate.length * 0.01;
}

function commandScore(command: UiCommandPaletteCommand, query: string): number | null {
  const terms = normalizeSearchText(query).trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return 0;

  const fields: Array<{ value: string; weight: number }> = [
    { value: command.label, weight: 8 },
    { value: command.description ?? '', weight: 2 },
    { value: command.group ?? '', weight: 3 },
    ...(command.keywords ?? []).map((value) => ({ value, weight: 6 })),
  ];
  let total = 0;

  for (const term of terms) {
    let best: number | null = null;
    for (const field of fields) {
      const score = subsequenceScore(term, normalizeSearchText(field.value));
      if (score !== null) {
        const weighted = score * field.weight;
        best = best === null ? weighted : Math.max(best, weighted);
      }
    }
    if (best === null) return null;
    total += best;
  }
  return total;
}

export function rankCommands(
  commands: UiCommandPaletteCommand[],
  query: string,
): UiCommandPaletteCommand[] {
  if (!query.trim()) return commands;

  return commands
    .map((command, index) => ({ command, index, score: commandScore(command, query) }))
    .filter(
      (entry): entry is { command: UiCommandPaletteCommand; index: number; score: number } =>
        entry.score !== null,
    )
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.command);
}
