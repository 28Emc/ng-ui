import { Component, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { OverlayContainer } from '@angular/cdk/overlay';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { SelectComponent, type SelectOption } from './select.component';
import { FIELD_CONTEXT, type FieldContext } from './field-context.token';

const FIELD_STUB: FieldContext = {
  errorId: () => 'err-1',
  hintId: () => 'hint-1',
  required: () => true,
};

@Component({
  selector: 'select-host',
  standalone: true,
  imports: [SelectComponent, FormsModule],
  template: `
    <ui-select
      [placeholder]="placeholder()"
      [name]="name()"
      [ariaLabel]="ariaLabel()"
      [invalid]="invalid()"
      [disabled]="disabled()"
      [options]="options()"
      [(ngModel)]="value"
    >
      <option value="a">Opción A</option>
      <option value="b">Opción B</option>
      <option value="" disabled hidden></option>
    </ui-select>
  `,
})
class SelectHost {
  readonly placeholder = signal('');
  readonly name = signal('');
  readonly ariaLabel = signal('Selector');
  readonly invalid = signal(false);
  readonly disabled = signal(false);
  readonly options = signal<SelectOption[]>([]);
  value = '';
}

@Component({
  selector: 'select-host-no-cva',
  standalone: true,
  imports: [SelectComponent],
  template: `<ui-select [options]="options()" />`,
})
class SelectHostNoCva {
  readonly options = signal<SelectOption[]>(['Uno', 'Dos']);
}

@Component({
  selector: 'select-host-with-field',
  standalone: true,
  imports: [SelectComponent],
  providers: [{ provide: FIELD_CONTEXT, useValue: FIELD_STUB }],
  template: `<ui-select [options]="options()" />`,
})
class SelectHostWithField {
  readonly options = signal<SelectOption[]>([{ label: 'Uno', value: '1' }]);
}

describe('SelectComponent', () => {
  let fixture: ComponentFixture<SelectHost>;
  let host: SelectHost;
  let trigger: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectHost, SelectHostNoCva, SelectHostWithField],
    }).compileComponents();
    fixture = TestBed.createComponent(SelectHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    trigger = fixture.nativeElement.querySelector('button[role="combobox"]') as HTMLButtonElement;
  });

  afterEach(() => {
    TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
  });

  const listbox = () =>
    document.querySelector('.cdk-overlay-container [role="listbox"]') as HTMLElement | null;

  const optionEls = () =>
    Array.from(listbox()?.querySelectorAll('[role="option"]') ?? []) as HTMLLIElement[];

  it('renders projected options inside a styled CDK overlay listbox', () => {
    expect(listbox()).toBeNull();
    trigger.click();
    fixture.detectChanges();

    expect(listbox()).not.toBeNull();
    expect(optionEls().map((el) => el.textContent?.trim())).toEqual(['Opción A', 'Opción B']);
  });

  it('renders placeholder when no value is selected', () => {
    host.placeholder.set('Elegir…');
    fixture.detectChanges();
    expect(trigger.textContent).toContain('Elegir…');
  });

  it('supports explicit options input and updates the model on click', () => {
    host.options.set([
      { label: 'Uno', value: '1' },
      { label: 'Dos', value: '2' },
    ]);
    fixture.detectChanges();

    trigger.click();
    fixture.detectChanges();
    optionEls()[1].click();
    fixture.detectChanges();

    expect(host.value).toBe('2');
    expect(trigger.textContent).toContain('Dos');
    expect(listbox()).toBeNull();
  });

  it('reflects a programmatic value through writeValue', () => {
    const comp = fixture.debugElement.query(By.directive(SelectComponent))
      .componentInstance as SelectComponent;
    comp.writeValue('b');
    fixture.detectChanges();
    expect(trigger.textContent).toContain('Opción B');
  });

  it('marks the field invalid via aria-invalid', () => {
    host.invalid.set(true);
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
  });

  it('disables the trigger and prevents opening', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    expect(trigger.disabled).toBe(true);
    trigger.click();
    fixture.detectChanges();
    expect(listbox()).toBeNull();
  });

  it('closes when clicking outside', () => {
    trigger.click();
    fixture.detectChanges();
    expect(listbox()).not.toBeNull();

    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(listbox()).toBeNull();
  });

  it('supports keyboard navigation with ArrowDown, Enter and Escape', () => {
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(listbox()).not.toBeNull();

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();

    expect(host.value).toBe('b');
    expect(listbox()).toBeNull();

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    expect(listbox()).not.toBeNull();

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(listbox()).toBeNull();
  });

  it('tracks touched state on blur', () => {
    const comp = fixture.debugElement.query(By.directive(SelectComponent))
      .componentInstance as SelectComponent;
    const touched = vi.fn();
    comp.registerOnTouched(touched);
    trigger.dispatchEvent(new Event('blur'));
    expect(touched).toHaveBeenCalled();
  });

  it('shows "Sin opciones" when there are no selectable options', () => {
    const empty = TestBed.createComponent(SelectHostNoCva);
    empty.componentInstance.options.set([]);
    empty.detectChanges();
    const btn = empty.nativeElement.querySelector('button[role="combobox"]') as HTMLButtonElement;
    btn.click();
    empty.detectChanges();
    expect(listbox()?.textContent).toContain('Sin opciones');
    expect(optionEls().length).toBe(0);
    empty.destroy();
  });

  it('supports string options and the default CVA callbacks', () => {
    const noCva = TestBed.createComponent(SelectHostNoCva);
    noCva.detectChanges();
    const btn = noCva.nativeElement.querySelector('button[role="combobox"]') as HTMLButtonElement;
    btn.click();
    noCva.detectChanges();
    expect(optionEls().map((el) => el.textContent?.trim())).toEqual(['Uno', 'Dos']);

    optionEls()[0].click();
    noCva.detectChanges();
    expect(btn.textContent).toContain('Uno');
    noCva.destroy();
  });

  it('derives description and required state from the field context', () => {
    const withField = TestBed.createComponent(SelectHostWithField);
    withField.detectChanges();
    const btn = withField.nativeElement.querySelector(
      'button[role="combobox"]',
    ) as HTMLButtonElement;
    expect(btn.getAttribute('aria-describedby')).toBe('err-1 hint-1');
    expect(btn.getAttribute('aria-required')).toBe('true');
    withField.destroy();
  });

  it('marks disabled options and does not select them', () => {
    host.options.set([
      { label: 'Uno', value: '1' },
      { label: 'Dos', value: '2', disabled: true },
    ]);
    fixture.detectChanges();
    trigger.click();
    fixture.detectChanges();
    const disabled = optionEls()[1];
    expect(disabled.getAttribute('aria-disabled')).toBe('true');
    expect(disabled.className).toContain('cursor-not-allowed');
    disabled.click();
    fixture.detectChanges();
    expect(host.value).toBe('');
    expect(listbox()).not.toBeNull();
  });

  it('ignores clicks that are not on an option', () => {
    host.options.set([{ label: 'Uno', value: '1' }]);
    fixture.detectChanges();
    trigger.click();
    fixture.detectChanges();
    (listbox() as HTMLElement).click();
    fixture.detectChanges();
    expect(host.value).toBe('');
    expect(listbox()).not.toBeNull();
  });

  it('tracks the hovered option and prevents mousedown default', () => {
    host.options.set([
      { label: 'Uno', value: '1' },
      { label: 'Dos', value: '2' },
    ]);
    fixture.detectChanges();
    trigger.click();
    fixture.detectChanges();
    const second = optionEls()[1];
    second.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(second.id);

    const mousedown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    second.dispatchEvent(mousedown);
    expect(mousedown.defaultPrevented).toBe(true);
  });

  it('opens and closes with the trigger and guards a second open', () => {
    host.options.set([{ label: 'Uno', value: '1' }]);
    fixture.detectChanges();
    trigger.click();
    fixture.detectChanges();
    expect(listbox()).not.toBeNull();

    trigger.click();
    fixture.detectChanges();
    expect(listbox()).toBeNull();

    const comp = fixture.debugElement.query(By.directive(SelectComponent))
      .componentInstance as SelectComponent;
    (comp as unknown as { open: () => void }).open();
    fixture.detectChanges();
    (comp as unknown as { open: () => void }).open();
    expect(listbox()).not.toBeNull();
  });

  it('supports Home and End keys', () => {
    host.options.set([
      { label: 'Uno', value: '1' },
      { label: 'Dos', value: '2' },
      { label: 'Tres', value: '3' },
    ]);
    fixture.detectChanges();

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(listbox()).toBeNull();

    trigger.click();
    fixture.detectChanges();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(optionEls()[2].id);

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(optionEls()[0].id);
  });

  it('wraps arrow navigation from an unset active index', () => {
    host.options.set([
      { label: 'Uno', value: '1' },
      { label: 'Dos', value: '2' },
      { label: 'Tres', value: '3' },
    ]);
    fixture.detectChanges();
    trigger.click();
    fixture.detectChanges();
    const comp = fixture.debugElement.query(By.directive(SelectComponent))
      .componentInstance as any;

    comp.activeIndex.set(-1);
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(optionEls()[2].id);

    comp.activeIndex.set(-1);
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(optionEls()[0].id);
  });

  it('closes on Enter when there is no active option and handles empty navigation', () => {
    const empty = TestBed.createComponent(SelectHostNoCva);
    empty.componentInstance.options.set([]);
    empty.detectChanges();
    const btn = empty.nativeElement.querySelector('button[role="combobox"]') as HTMLButtonElement;

    btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    empty.detectChanges();
    expect(listbox()).not.toBeNull();

    btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    empty.detectChanges();
    expect(listbox()).toBeNull();
    empty.destroy();
  });

  it('ignores interactions while disabled', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    const comp = fixture.debugElement.query(By.directive(SelectComponent))
      .componentInstance as any;
    comp.setDisabledState(true);
    comp.toggle();
    comp.open();
    comp.onTriggerKeydown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();
    expect(listbox()).toBeNull();
  });

  it('closes through overlay outside-click and keydown event subscriptions', () => {
    host.options.set([{ label: 'Uno', value: '1' }]);
    fixture.detectChanges();
    trigger.click();
    fixture.detectChanges();
    expect(listbox()).not.toBeNull();

    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(listbox()).toBeNull();

    trigger.click();
    fixture.detectChanges();
    expect(listbox()).not.toBeNull();

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(listbox()).toBeNull();
  });

  it('closes when the overlay is detached externally and cleans up', () => {
    host.options.set([{ label: 'Uno', value: '1' }]);
    fixture.detectChanges();
    trigger.click();
    fixture.detectChanges();
    const comp = fixture.debugElement.query(By.directive(SelectComponent))
      .componentInstance as any;

    comp.overlayRef?.detach();
    fixture.detectChanges();
    expect(listbox()).toBeNull();
    expect(comp.overlayRef).toBeNull();
    expect(comp.isOpen()).toBe(false);
  });

  it('guards against re-entrant close', () => {
    host.options.set([{ label: 'Uno', value: '1' }]);
    fixture.detectChanges();
    trigger.click();
    fixture.detectChanges();
    const comp = fixture.debugElement.query(By.directive(SelectComponent))
      .componentInstance as any;

    comp.closing = true;
    comp.close();
    fixture.detectChanges();
    expect(listbox()).not.toBeNull();
    comp.closing = false;
  });

  it('uses the trigger width when it is measurable', () => {
    host.options.set([{ label: 'Uno', value: '1' }]);
    fixture.detectChanges();
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      width: 220,
      height: 40,
      top: 0,
      left: 0,
      right: 220,
      bottom: 40,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    trigger.click();
    fixture.detectChanges();
    expect(listbox()).not.toBeNull();
  });

  it('reflects an unknown value as no selection', () => {
    host.options.set([{ label: 'Uno', value: '1' }]);
    host.placeholder.set('Elegir');
    fixture.detectChanges();
    const comp = fixture.debugElement.query(By.directive(SelectComponent))
      .componentInstance as SelectComponent;
    comp.writeValue('missing');
    fixture.detectChanges();
    expect(trigger.textContent).toContain('Elegir');
  });

  it('syncs projected options through a MutationObserver when available', () => {
    const original = (globalThis as { MutationObserver?: unknown }).MutationObserver;
    const observed: Node[] = [];
    class FakeObserver {
      observe(target: Node): void {
        observed.push(target);
      }
      disconnect(): void {
        /* noop */
      }
    }
    (globalThis as { MutationObserver?: unknown }).MutationObserver = FakeObserver;
    try {
      const obs = TestBed.createComponent(SelectHost);
      obs.detectChanges();
      expect(observed.length).toBe(1);
      obs.destroy();
    } finally {
      (globalThis as { MutationObserver?: unknown }).MutationObserver = original;
    }
  });
});
