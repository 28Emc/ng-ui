import { Component, computed, input } from '@angular/core';
import {
  LucideAlertCircle,
  LucideArrowRight,
  LucideBarChart,
  LucideBell,
  LucideBookmark,
  LucideBox,
  LucideCalendar,
  LucideCheck,
  LucideCheckCircle,
  LucideChevronDown,
  LucideChevronLeft,
  LucideChevronRight,
  LucideChevronUp,
  LucideClock,
  LucideCode,
  LucideCopy,
  LucideDownload,
  LucideDynamicIcon,
  LucideEdit,
  LucideExternalLink,
  LucideEye,
  LucideEyeOff,
  LucideFileText,
  LucideFilter,
  LucideFolder,
  LucideGripVertical,
  LucideHeart,
  LucideHome,
  LucideInbox,
  LucideInfo,
  LucideLayers,
  LucideLayoutGrid,
  LucideLock,
  LucideMail,
  LucideMaximize,
  LucideMenu,
  LucideMoon,
  LucideMoreHorizontal,
  LucideMoreVertical,
  LucidePalette,
  LucidePlus,
  LucideRefreshCw,
  LucideRotateCcw,
  LucideSearch,
  LucideSettings,
  LucideShare,
  LucideShield,
  LucideStar,
  LucideSun,
  LucideTrash,
  LucideTrendingUp,
  LucideTriangleAlert,
  LucideUpload,
  LucideUser,
  LucideUsers,
  LucideX,
  LucideXCircle,
  LucideZap,
  type LucideIconInput,
} from '@lucide/angular';

export const UI_ICON_MAP = {
  'alert-circle': LucideAlertCircle,
  'alert-triangle': LucideTriangleAlert,
  'arrow-right': LucideArrowRight,
  'bar-chart': LucideBarChart,
  bell: LucideBell,
  bookmark: LucideBookmark,
  box: LucideBox,
  calendar: LucideCalendar,
  check: LucideCheck,
  'check-circle': LucideCheckCircle,
  'chevron-down': LucideChevronDown,
  'chevron-left': LucideChevronLeft,
  'chevron-right': LucideChevronRight,
  'chevron-up': LucideChevronUp,
  clock: LucideClock,
  code: LucideCode,
  copy: LucideCopy,
  download: LucideDownload,
  edit: LucideEdit,
  'external-link': LucideExternalLink,
  eye: LucideEye,
  'eye-off': LucideEyeOff,
  'file-text': LucideFileText,
  filter: LucideFilter,
  folder: LucideFolder,
  'grip-vertical': LucideGripVertical,
  heart: LucideHeart,
  home: LucideHome,
  inbox: LucideInbox,
  info: LucideInfo,
  layers: LucideLayers,
  'layout-grid': LucideLayoutGrid,
  lock: LucideLock,
  mail: LucideMail,
  maximize: LucideMaximize,
  menu: LucideMenu,
  moon: LucideMoon,
  'more-horizontal': LucideMoreHorizontal,
  'more-vertical': LucideMoreVertical,
  palette: LucidePalette,
  plus: LucidePlus,
  'refresh-cw': LucideRefreshCw,
  'rotate-ccw': LucideRotateCcw,
  search: LucideSearch,
  settings: LucideSettings,
  share: LucideShare,
  shield: LucideShield,
  star: LucideStar,
  sun: LucideSun,
  trash: LucideTrash,
  'trending-up': LucideTrendingUp,
  upload: LucideUpload,
  user: LucideUser,
  users: LucideUsers,
  x: LucideX,
  'x-circle': LucideXCircle,
  zap: LucideZap,
} as const satisfies Record<string, LucideIconInput>;

export type UiIconName = keyof typeof UI_ICON_MAP;
export const UI_ICON_NAMES = Object.keys(UI_ICON_MAP) as UiIconName[];

@Component({
  selector: 'ui-icon',
  standalone: true,
  imports: [LucideDynamicIcon],
  template: `
    <svg
      class="block shrink-0"
      [lucideIcon]="resolvedIcon()"
      [size]="size()"
      [strokeWidth]="strokeWidth()"
      [title]="title() || null"
    />
  `,
})
export class UiIconComponent {
  readonly name = input<string>('');
  readonly icon = input<LucideIconInput | null>(null);
  readonly size = input(16);
  readonly strokeWidth = input(2);
  readonly title = input<string>('');

  protected readonly resolvedIcon = computed<LucideIconInput>(() => {
    const explicit = this.icon();
    if (explicit) {
      return explicit;
    }
    const key = this.name() as UiIconName;
    const found = UI_ICON_MAP[key];
    if (!found) {
      if (this.name()) {
        console.warn(`Icon "${this.name()}" not found in UI_ICON_MAP`);
      }
      return LucideAlertCircle;
    }
    return found;
  });
}
