import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { MultiSelectComponent, MultiSelectOption } from './multiselect.component';
import { LocaleService } from '../locale/locale.service';

const OPTIONS: MultiSelectOption[] = [
  { label: 'Angular', value: 'angular' },
  { label: 'React', value: 'react' },
  { label: 'Vue', value: 'vue' },
  { label: 'Svelte', value: 'svelte' },
  { label: 'SolidJS', value: 'solid' },
];

@Component({
  selector: 'multiselect-host',
  standalone: true,
  imports: [MultiSelectComponent, FormsModule],
  template: `
    <ui-multiselect
      [options]="options()"
      [name]="name()"
      [invalid]="invalid()"
      [ngModel]="value()"
      (ngModelChange)="value.set($event)"
    />
  `,
})
class MultiSelectHost {
  readonly options = signal<MultiSelectOption[]>(OPTIONS);
  readonly name = signal('');
  readonly invalid = signal(false);
  readonly value = signal<string[]>([]);
}

@Component({
  selector: 'multiselect-host-no-cva',
  standalone: true,
  imports: [MultiSelectComponent],
  template: `<ui-multiselect [options]="options()" />`,
})
class MultiSelectHostNoCva {
  readonly options = signal<MultiSelectOption[]>(['Angular', 'React']);
}

describe('MultiSelectComponent', () => {
  let fixture: ComponentFixture<MultiSelectHost>;
  let host: MultiSelectHost;
  let locale: LocaleService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MultiSelectHost, MultiSelectHostNoCva],
      providers: [LocaleService, { provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(MultiSelectHost);
    host = fixture.componentInstance;
    locale = TestBed.inject(LocaleService);
    fixture.detectChanges();
  });

  function input(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input[role="combobox"]') as HTMLInputElement;
  }

  function comp(): MultiSelectComponent {
    return fixture.debugElement.query(By.directive(MultiSelectComponent))
      .componentInstance as MultiSelectComponent;
  }

  function listboxOptions(): HTMLLIElement[] {
    return Array.from(
      document.querySelectorAll('ul[role="listbox"] li[role="option"]'),
    ) as HTMLLIElement[];
  }

  it('starts empty with all options available', () => {
    expect(input().value).toBe('');
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    expect(listboxOptions().length).toBe(5);
  });

  it('renders a checkbox per option', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const boxes = document.querySelectorAll('ul[role="listbox"] li[role="option"] span');
    const checked = Array.from(boxes).filter((el) =>
      (el as HTMLElement).classList.contains('border-brand-500'),
    );
    expect(checked.length).toBe(0);
  });

  it('filters options while typing', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    input().value = 're';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(listboxOptions().map((o) => o.textContent?.trim())).toEqual(['React']);
  });

  it('shows "Sin resultados" when nothing matches', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    input().value = 'zzz';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const listbox = document.querySelector('ul[role="listbox"]');
    expect(listbox?.textContent).toContain('Sin resultados');
  });

  it('toggles a value when an option is clicked', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    listboxOptions()[0].click();
    fixture.detectChanges();
    expect(host.value()).toEqual(['angular']);
  });

  it('keeps the listbox open after selecting', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    listboxOptions()[0].click();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    expect(listboxOptions().length).toBe(5);
  });

  it('selects multiple values', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    listboxOptions()[0].click();
    listboxOptions()[1].click();
    listboxOptions()[2].click();
    fixture.detectChanges();
    expect(host.value()).toEqual(['angular', 'react', 'vue']);
  });

  it('deselects a value on second click', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    listboxOptions()[0].click();
    fixture.detectChanges();
    listboxOptions()[0].click();
    fixture.detectChanges();
    expect(host.value()).toEqual([]);
  });

  it('renders a chip per selected value', async () => {
    host.value.set(['angular', 'react']);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const chips = fixture.nativeElement.querySelectorAll('ui-chip');
    expect(chips.length).toBe(2);
    expect(chips[0].textContent).toContain('Angular');
  });

  it('collapses chips beyond maxChips with a counter', async () => {
    host.value.set(['angular', 'react', 'vue', 'svelte']);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const chips = fixture.nativeElement.querySelectorAll('ui-chip');
    expect(chips.length).toBe(3);
    const container = input().closest('div') as HTMLElement;
    expect(container.textContent).toContain('+1');
  });

  it('removes a value when its chip button is clicked', async () => {
    host.value.set(['angular', 'react']);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const chipButtons = Array.from(
      fixture.nativeElement.querySelectorAll('ui-chip button'),
    ) as HTMLButtonElement[];
    expect(chipButtons.length).toBe(2);
    expect(chipButtons[0].getAttribute('aria-label')).toBe(`${locale.translate('remove')} Angular`);
    chipButtons[0].click();
    fixture.detectChanges();
    expect(host.value()).toEqual(['react']);
  });

  it('reflects a programmatic value', () => {
    comp().writeValue(['vue', 'solid']);
    fixture.detectChanges();
    const chips = fixture.nativeElement.querySelectorAll('ui-chip');
    expect(chips.length).toBe(2);
    expect(chips[0].textContent).toContain('Vue');
  });

  it('removes the last value with Backspace on empty input', async () => {
    host.value.set(['angular', 'react']);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    fixture.detectChanges();
    expect(host.value()).toEqual(['angular']);
  });

  it('limits the listbox height to maxVisibleOptions', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const listbox = document.querySelector('ul[role="listbox"]') as HTMLElement;
    expect(listbox.style.maxHeight).toBe(`${5 * 40 + 12}px`);
  });

  it('does not select a disabled option', () => {
    host.options.set([
      { label: 'Angular', value: 'angular' },
      { label: 'Bloqueado', value: 'blocked', disabled: true },
    ]);
    fixture.detectChanges();
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const options = listboxOptions();
    options[1].click();
    fixture.detectChanges();
    expect(host.value()).toEqual([]);
  });

  it('closes on Escape', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('navigates with arrows and toggles with Enter', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(host.value()).toEqual(['angular']);
    expect((comp() as any).isOpen()).toBe(true);
  });

  it('forwards name and disables autofill on the search input', () => {
    host.name.set('skills');
    fixture.detectChanges();
    expect(input().getAttribute('name')).toBe('skills');
    expect(input().getAttribute('autocomplete')).toBe('off');
    expect(input().classList.contains('focus-visible:outline-none')).toBe(true);
  });

  it('renders a focus-within ring on the field wrapper', () => {
    const wrapper = Array.from(fixture.nativeElement.querySelectorAll('div')).find((d) =>
      (d as HTMLElement).classList.contains('focus-within:ring-4'),
    );
    expect(wrapper).toBeTruthy();
  });

  it('closes on click outside via pointerdown and supports toggle button and setDisabledState', () => {
    const toggleBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Alternar opciones"]',
    ) as HTMLButtonElement;
    toggleBtn.click();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);

    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);

    toggleBtn.click();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    toggleBtn.click();
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);

    comp().setDisabledState(true);
    fixture.detectChanges();
    expect(input().disabled).toBe(true);
  });

  it('focuses the search and opens when the field is pressed', () => {
    const field = input().closest('div') as HTMLElement;
    field.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    expect(document.activeElement).toBe(input());
  });

  it('prevents mousedown default on chips and does not open from them', async () => {
    host.value.set(['angular']);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const chipButton = fixture.nativeElement.querySelector('ui-chip button') as HTMLButtonElement;
    const ev = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    chipButton.dispatchEvent(ev);
    fixture.detectChanges();
    expect(ev.defaultPrevented).toBe(true);
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('opens when typing while closed', () => {
    input().value = 're';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    expect(listboxOptions().map((o) => o.textContent?.trim())).toEqual(['React']);
  });

  it('tracks the hovered option and prevents option mousedown default', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const second = listboxOptions()[1];
    second.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(input().getAttribute('aria-activedescendant')).toBe(second.id);

    const ev = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    second.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
  });

  it('closes on Enter when there is no active option', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);

    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('opens with ArrowDown from closed, navigates up, and handles empty results', () => {
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(true);
    expect((comp() as any).activeIndex()).toBe(-1);

    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    fixture.detectChanges();
    expect((comp() as any).activeIndex()).toBe(4);

    input().value = 'zzz';
    input().dispatchEvent(new Event('input'));
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();
    expect((comp() as any).activeIndex()).toBe(-1);
  });

  it('ignores clicks on the listbox background', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const listbox = document.querySelector('ul[role="listbox"]') as HTMLElement;
    listbox.click();
    fixture.detectChanges();
    expect(host.value()).toEqual([]);
    expect((comp() as any).isOpen()).toBe(true);
  });

  it('closes shortly after blur', async () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    input().dispatchEvent(new Event('blur'));
    await new Promise((resolve) => setTimeout(resolve, 5));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('closes on an outside click event', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('closes via overlay keydown escape events', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect((comp() as any).isOpen()).toBe(false);
  });

  it('cleans up when the overlay is detached externally', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const c = comp() as any;
    c.overlayRef.detach();
    fixture.detectChanges();
    expect(c.isOpen()).toBe(false);
    expect(c.overlayRef).toBeNull();
  });

  it('guards against re-entrant close', () => {
    input().dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    const c = comp() as any;
    c.closing = true;
    c.close();
    fixture.detectChanges();
    expect(c.isOpen()).toBe(true);
    c.closing = false;
  });

  it('renders a chip for a selected value missing from options', async () => {
    host.value.set(['ghost']);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const chips = fixture.nativeElement.querySelectorAll('ui-chip');
    expect(chips.length).toBe(1);
    expect(chips[0].textContent).toContain('ghost');
  });

  it('applies invalid styling when invalid', () => {
    host.invalid.set(true);
    fixture.detectChanges();
    const wrapper = input().closest('div')?.parentElement as HTMLElement;
    expect(wrapper.className).toContain('border-danger');
  });

  it('supports string options and default CVA callbacks', () => {
    const noCva = TestBed.createComponent(MultiSelectHostNoCva);
    noCva.detectChanges();
    const search = noCva.nativeElement.querySelector('input[role="combobox"]') as HTMLInputElement;
    search.dispatchEvent(new Event('focus'));
    noCva.detectChanges();
    const opts = Array.from(
      document.querySelectorAll('ul[role="listbox"] li[role="option"]'),
    ) as HTMLLIElement[];
    expect(opts.map((o) => o.textContent?.trim())).toEqual(['Angular', 'React']);

    opts[0].click();
    noCva.detectChanges();
    const chips = noCva.nativeElement.querySelectorAll('ui-chip');
    expect(chips.length).toBe(1);
    expect(chips[0].textContent).toContain('Angular');
    noCva.destroy();
  });
});
