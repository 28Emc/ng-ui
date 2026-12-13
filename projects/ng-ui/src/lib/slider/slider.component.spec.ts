import { Component, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { SliderComponent } from './slider.component';

@Component({
  selector: 'slider-host',
  standalone: true,
  imports: [SliderComponent, FormsModule],
  template: `
    <ui-slider
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [size]="size()"
      [invalid]="invalid()"
      [disabled]="disabled()"
      [ariaLabel]="label()"
      [id]="id()"
      [name]="name()"
      [ngModel]="value()"
      (ngModelChange)="value.set($event)"
    />
  `,
})
class SliderHost {
  readonly value = signal(25);
  readonly min = signal(0);
  readonly max = signal(100);
  readonly step = signal(1);
  readonly size = signal<'sm' | 'md' | 'lg'>('md');
  readonly invalid = signal(false);
  readonly disabled = signal(false);
  readonly label = signal('Volumen');
  readonly id = signal('volume');
  readonly name = signal('volume');
}

describe('SliderComponent', () => {
  let fixture: ComponentFixture<SliderHost>;
  let host: SliderHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SliderHost] }).compileComponents();
    fixture = TestBed.createComponent(SliderHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  function input(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input[type="range"]') as HTMLInputElement;
  }

  function component(): SliderComponent {
    return fixture.debugElement.query(By.directive(SliderComponent))
      .componentInstance as SliderComponent;
  }

  it('renders a native range input with defaults and wiring', () => {
    expect(input().type).toBe('range');
    expect(input().min).toBe('0');
    expect(input().max).toBe('100');
    expect(input().step).toBe('1');
    expect(input().getAttribute('aria-label')).toBe('Volumen');
    expect(input().getAttribute('aria-required')).toBeNull();
    expect(input().getAttribute('aria-invalid')).toBeNull();
    expect(input().getAttribute('aria-describedby')).toBeNull();
    expect(input().id).toBe('volume');
    expect(input().name).toBe('volume');
  });

  it('reflects the model value', () => {
    expect(input().value).toBe('25');
  });

  it('emits a number when the user moves the thumb', () => {
    input().value = '40';
    input().dispatchEvent(new Event('input'));
    expect(host.value()).toBe(40);
    expect(input().value).toBe('40');
  });

  it('clamps programmatic values to the range', () => {
    component().writeValue(250);
    fixture.detectChanges();
    expect(input().value).toBe('100');

    component().writeValue(-10);
    fixture.detectChanges();
    expect(input().value).toBe('0');

    component().writeValue(null);
    fixture.detectChanges();
    expect(input().value).toBe('0');
  });

  it('renders the filled track as a percentage of the range', () => {
    expect(input().style.getPropertyValue('--slider-progress')).toBe('25.00%');

    host.min.set(20);
    host.max.set(60);
    component().writeValue(40);
    fixture.detectChanges();
    expect(input().style.getPropertyValue('--slider-progress')).toBe('50.00%');

    host.min.set(10);
    host.max.set(10);
    fixture.detectChanges();
    expect(input().style.getPropertyValue('--slider-progress')).toBe('0.00%');
  });

  it('applies the size class', () => {
    expect(input().classList.contains('is-md')).toBe(true);

    host.size.set('lg');
    fixture.detectChanges();
    expect(input().classList.contains('is-lg')).toBe(true);
    expect(input().classList.contains('is-md')).toBe(false);
  });

  it('disables the native input from the input and from the form state', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    expect(input().disabled).toBe(true);

    host.disabled.set(false);
    component().setDisabledState(true);
    fixture.detectChanges();
    expect(input().disabled).toBe(true);
    expect(input().classList.contains('opacity-50')).toBe(true);
  });

  it('forwards invalid state to the native input and the track', () => {
    host.invalid.set(true);
    fixture.detectChanges();
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(input().classList.contains('is-invalid')).toBe(true);
  });

  it('reports touched on blur', () => {
    const onTouched = vi.fn();
    component().registerOnTouched(onTouched);
    input().dispatchEvent(new Event('blur'));
    expect(onTouched).toHaveBeenCalledTimes(1);
  });

  it('registerOnChange receives the latest value', () => {
    const values: number[] = [];
    component().registerOnChange((value) => values.push(value));
    input().value = '70';
    input().dispatchEvent(new Event('input'));
    input().value = '80';
    input().dispatchEvent(new Event('input'));
    expect(values).toEqual([70, 80]);
  });
});
