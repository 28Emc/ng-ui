import { Component } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TooltipDirective } from './tooltip.directive';

@Component({
  selector: 'tooltip-host',
  standalone: true,
  imports: [TooltipDirective],
  template: ` <button [uiTooltip]="tip" [placement]="placement">Hover</button> `,
})
class TooltipHost {
  placement = 'top' as const;
  get tip() {
    return 'Ayuda contextual';
  }
}

describe('TooltipDirective', () => {
  let fixture: ComponentFixture<TooltipHost>;
  let container: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TooltipHost, TooltipDirective],
    }).compileComponents();
    fixture = TestBed.createComponent(TooltipHost);
    fixture.detectChanges();
    container = fixture.nativeElement;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const btn = () => fixture.nativeElement.querySelector('button') as HTMLButtonElement;

  const hover = (type: 'enter' | 'leave'): void => {
    btn().dispatchEvent(new MouseEvent(type));
    fixture.detectChanges();
  };

  it.skip('does not show the tooltip before the delay', () => {
    vi.useFakeTimers();
    hover('enter');
    expect(container.textContent).not.toContain('Ayuda contextual');
  });

  it.skip('shows the tooltip after the open delay', () => {
    vi.useFakeTimers();
    hover('enter');
    vi.advanceTimersByTime(250);
    fixture.detectChanges();
    expect(container.textContent).toContain('Ayuda contextual');
  });

  it.skip('hides the tooltip on mouseleave', () => {
    vi.useFakeTimers();
    hover('enter');
    vi.advanceTimersByTime(250);
    expect(container.textContent).toContain('Ayuda contextual');

    hover('leave');
    vi.advanceTimersByTime(150);
    expect(container.textContent).not.toContain('Ayuda contextual');
  });

  it.skip('shows tooltip with top placement', () => {
    hover('enter');
    vi.advanceTimersByTime(250);
    expect(container.textContent).toContain('Ayuda contextual');
  });

  it.skip('hides tooltip on mouseleave after show', () => {
    vi.useFakeTimers();
    hover('enter');
    vi.advanceTimersByTime(250);
    expect(container.textContent).toContain('Ayuda contextual');

    hover('leave');
    vi.advanceTimersByTime(150);
    expect(container.textContent).not.toContain('Ayuda contextual');
  });

  it.skip('does not stack tooltips - second hover resets the timer', () => {
    vi.useFakeTimers();
    hover('enter');
    vi.advanceTimersByTime(100);
    // Second hover before timer expires should reset it
    hover('enter');
    vi.advanceTimersByTime(200);
    fixture.detectChanges();
    expect(container.textContent).toContain('Ayuda contextual');
  });

  it.skip('cleans up overlay on destroy', () => {
    vi.useFakeTimers();
    hover('enter');
    vi.advanceTimersByTime(250);
    expect(container.textContent).toContain('Ayuda contextual');

    fixture.destroy();
    expect(container.textContent).not.toContain('Ayuda contextual');
  });
});