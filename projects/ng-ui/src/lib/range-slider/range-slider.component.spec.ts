import { Component, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { RangeSliderComponent, type RangeSliderValue } from './range-slider.component';
import { LocaleService } from '../locale/locale.service';

@Component({
  selector: 'range-slider-host',
  standalone: true,
  imports: [RangeSliderComponent, FormsModule],
  template: `
    <ui-range-slider
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [size]="size()"
      [invalid]="invalid()"
      [disabled]="disabled()"
      [id]="id()"
      [name]="name()"
      ariaLabel="Rango de precio"
      [ngModel]="range()"
      (ngModelChange)="range.set($event)"
    />
  `,
})
class RangeSliderHost {
  readonly range = signal<RangeSliderValue>([30, 70]);
  readonly min = signal(0);
  readonly max = signal(100);
  readonly step = signal(1);
  readonly size = signal<'sm' | 'md' | 'lg'>('md');
  readonly invalid = signal(false);
  readonly disabled = signal(false);
  readonly id = signal('price');
  readonly name = signal('price');
}

describe('RangeSliderComponent', () => {
  let fixture: ComponentFixture<RangeSliderHost>;
  let host: RangeSliderHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RangeSliderHost] }).compileComponents();
    fixture = TestBed.createComponent(RangeSliderHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  function startInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector('.thumb-input.start') as HTMLInputElement;
  }

  function endInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector('.thumb-input.end') as HTMLInputElement;
  }

  function wrapper(): HTMLElement {
    return fixture.nativeElement.querySelector('.range-wrap') as HTMLElement;
  }

  function component(): RangeSliderComponent {
    return fixture.debugElement.query(By.directive(RangeSliderComponent))
      .componentInstance as RangeSliderComponent;
  }

  it('renders two native range inputs with defaults', () => {
    expect(startInput().type).toBe('range');
    expect(endInput().type).toBe('range');
    expect(startInput().min).toBe('0');
    expect(endInput().max).toBe('100');
    expect(startInput().step).toBe('1');
    const locale = TestBed.inject(LocaleService);
    expect(startInput().getAttribute('aria-label')).toBe(locale.translate('rangeStart'));
    expect(endInput().getAttribute('aria-label')).toBe(locale.translate('rangeEnd'));
    expect(wrapper().getAttribute('role')).toBe('group');
    expect(wrapper().getAttribute('aria-label')).toBe('Rango de precio');
    expect(startInput().id).toBe('price-start');
    expect(endInput().name).toBe('price-end');
  });

  it('reflects both model values', () => {
    expect(startInput().value).toBe('30');
    expect(endInput().value).toBe('70');
  });

  it('clamps the start thumb to the end value', () => {
    startInput().value = '90';
    startInput().dispatchEvent(new Event('input'));
    expect(host.range()).toEqual([70, 70]);
  });

  it('clamps the end thumb to the start value', () => {
    endInput().value = '10';
    endInput().dispatchEvent(new Event('input'));
    expect(host.range()).toEqual([30, 30]);
  });

  it('emits arrays in order when the user moves each thumb', () => {
    const values: RangeSliderValue[] = [];
    component().registerOnChange((value) => values.push(value));

    startInput().value = '40';
    startInput().dispatchEvent(new Event('input'));
    endInput().value = '80';
    endInput().dispatchEvent(new Event('input'));

    expect(values).toEqual([
      [40, 70],
      [40, 80],
    ]);
  });

  it('normalizes unordered and out-of-range programmatic values', () => {
    component().writeValue([80, 20]);
    fixture.detectChanges();
    expect(component().value()).toEqual([20, 80]);

    component().writeValue([-10, 250]);
    fixture.detectChanges();
    expect(component().value()).toEqual([0, 100]);

    component().writeValue(null);
    fixture.detectChanges();
    expect(component().value()).toEqual([0, 100]);
  });

  it('positions the filled track between both thumbs', () => {
    const fill = fixture.nativeElement.querySelector('.fill') as HTMLElement;
    expect(parseFloat(fill.style.left)).toBeCloseTo(30);
    expect(parseFloat(fill.style.right)).toBeCloseTo(30);

    component().writeValue([20, 80]);
    fixture.detectChanges();
    expect(parseFloat(fill.style.left)).toBeCloseTo(20);
    expect(parseFloat(fill.style.right)).toBeCloseTo(20);
  });

  it('collapses the filled track when the range has no span', () => {
    host.min.set(10);
    host.max.set(10);
    fixture.detectChanges();
    const fill = fixture.nativeElement.querySelector('.fill') as HTMLElement;
    expect(parseFloat(fill.style.left)).toBeCloseTo(0);
    expect(parseFloat(fill.style.right)).toBeCloseTo(100);
  });

  it('applies the size class to the wrapper', () => {
    expect(wrapper().classList.contains('is-md')).toBe(true);

    host.size.set('sm');
    fixture.detectChanges();
    expect(wrapper().classList.contains('is-sm')).toBe(true);
    expect(wrapper().classList.contains('is-md')).toBe(false);
  });

  it('disables both inputs from the input and the form state', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    expect(startInput().disabled).toBe(true);
    expect(endInput().disabled).toBe(true);

    host.disabled.set(false);
    component().setDisabledState(true);
    fixture.detectChanges();
    expect(startInput().disabled).toBe(true);
    expect(wrapper().classList.contains('is-disabled')).toBe(true);
  });

  it('forwards invalid state to the inputs and wrapper', () => {
    host.invalid.set(true);
    fixture.detectChanges();
    expect(startInput().getAttribute('aria-invalid')).toBe('true');
    expect(endInput().getAttribute('aria-invalid')).toBe('true');
    expect(wrapper().classList.contains('is-invalid')).toBe(true);
  });

  it('reports touched on blur', () => {
    const onTouched = vi.fn();
    component().registerOnTouched(onTouched);
    startInput().dispatchEvent(new Event('blur'));
    endInput().dispatchEvent(new Event('blur'));
    expect(onTouched).toHaveBeenCalledTimes(2);
  });
});
