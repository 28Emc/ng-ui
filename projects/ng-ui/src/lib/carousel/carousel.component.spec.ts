import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CarouselComponent } from './carousel.component';

@Component({
  selector: 'carousel-host',
  standalone: true,
  imports: [CarouselComponent],
  template: `
    <ui-carousel
      [index]="index()"
      (indexChange)="onIndexChange($event)"
      [loop]="loop()"
      [autoplay]="autoplay()"
      [autoplayInterval]="interval()"
      [showArrows]="showArrows()"
      [showDots]="showDots()"
      [swipeable]="swipeable()"
      [pauseOnHover]="pauseOnHover()"
    >
      @for (slide of slides(); track slide) {
        <div class="w-full shrink-0" data-slide>{{ slide }}</div>
      }
    </ui-carousel>
  `,
})
class CarouselHost {
  readonly index = signal(0);
  readonly loop = signal(true);
  readonly autoplay = signal(false);
  readonly interval = signal<number | string>(1000);
  readonly showArrows = signal(true);
  readonly showDots = signal(true);
  readonly swipeable = signal(true);
  readonly pauseOnHover = signal(true);
  readonly slides = signal(['Slide A', 'Slide B', 'Slide C']);
  readonly indices: number[] = [];

  onIndexChange(index: number): void {
    this.indices.push(index);
    this.index.set(index);
  }
}

describe('CarouselComponent', () => {
  let fixture: ComponentFixture<CarouselHost>;
  let host: CarouselHost;
  let component: CarouselComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarouselHost],
      providers: [{ provide: LOCALE_ID, useValue: 'es-PE' }],
    }).compileComponents();
    fixture = TestBed.createComponent(CarouselHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    component = fixture.debugElement.query(By.directive(CarouselComponent)).componentInstance;
  });

  function track(): HTMLElement {
    return fixture.nativeElement.querySelector('[data-track]') as HTMLElement;
  }

  function slides(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('[data-slide]')) as HTMLElement[];
  }

  function prevButton(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('[data-prev]') as HTMLButtonElement;
  }

  function nextButton(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('[data-next]') as HTMLButtonElement;
  }

  function dots(): HTMLButtonElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('[data-dot]')) as HTMLButtonElement[];
  }

  it('renders all projected slides and a dot per slide', () => {
    expect(slides()).toHaveLength(3);
    expect(dots()).toHaveLength(3);
    expect(track().style.transform).toBe('translateX(0%)');
  });

  it('moves to the next slide and updates the model', () => {
    nextButton().click();
    fixture.detectChanges();

    expect(host.index()).toBe(1);
    expect(host.indices).toEqual([1]);
    expect(track().style.transform).toBe('translateX(-100%)');
  });

  it('moves to the previous slide', () => {
    host.index.set(2);
    fixture.detectChanges();
    prevButton().click();
    fixture.detectChanges();

    expect(host.index()).toBe(1);
    expect(track().style.transform).toBe('translateX(-100%)');
  });

  it('wraps from the last slide to the first when loop is enabled', () => {
    host.index.set(2);
    fixture.detectChanges();
    nextButton().click();
    fixture.detectChanges();

    expect(host.index()).toBe(0);
    expect(track().style.transform).toBe('translateX(0%)');
  });

  it('does not wrap and disables arrows at the ends when loop is disabled', () => {
    host.loop.set(false);
    fixture.detectChanges();

    expect(prevButton().disabled).toBe(true);

    host.index.set(2);
    fixture.detectChanges();
    nextButton().click();
    fixture.detectChanges();

    expect(host.index()).toBe(2);
    expect(nextButton().disabled).toBe(true);
  });

  it('clamps the index when slides are removed', () => {
    host.index.set(2);
    fixture.detectChanges();
    host.slides.update((s) => s.slice(0, 2));
    fixture.detectChanges();

    expect(host.index()).toBe(1);
    expect(track().style.transform).toBe('translateX(-100%)');
  });

  it('advances on a left swipe and goes back on a right swipe', () => {
    (
      component as unknown as {
        onPointerDown(event: { clientX: number }): void;
        onPointerMove(event: { clientX: number }): void;
      }
    ).onPointerDown({ clientX: 200 });
    (
      component as unknown as {
        onPointerMove(event: { clientX: number }): void;
      }
    ).onPointerMove({ clientX: 100 });
    fixture.detectChanges();
    expect(host.index()).toBe(1);

    (
      component as unknown as {
        onPointerDown(event: { clientX: number }): void;
        onPointerMove(event: { clientX: number }): void;
      }
    ).onPointerDown({ clientX: 100 });
    (
      component as unknown as {
        onPointerMove(event: { clientX: number }): void;
      }
    ).onPointerMove({ clientX: 200 });
    fixture.detectChanges();
    expect(host.index()).toBe(0);
  });

  it('autoplays when enabled and advances on the interval', () => {
    vi.useFakeTimers();
    host.autoplay.set(true);
    fixture.detectChanges();

    vi.advanceTimersByTime(1000);
    expect(host.index()).toBe(1);

    vi.advanceTimersByTime(1000);
    expect(host.index()).toBe(2);

    vi.useRealTimers();
  });

  it('navigates to a slide when a dot is clicked', () => {
    dots()[2].click();
    fixture.detectChanges();

    expect(host.index()).toBe(2);
    expect(track().style.transform).toBe('translateX(-200%)');
  });

  it('marks the active dot with aria-current', () => {
    host.index.set(1);
    fixture.detectChanges();

    expect(dots()[1].getAttribute('aria-current')).toBe('true');
    expect(dots()[0].getAttribute('aria-current')).toBeNull();
  });

  function region(): HTMLElement {
    return fixture.nativeElement.querySelector('[role="region"]') as HTMLElement;
  }

  function pointer(type: string, clientX: number): void {
    track().dispatchEvent(new MouseEvent(type, { clientX, bubbles: true }));
  }

  it('hides the arrows and dots when requested', () => {
    host.showArrows.set(false);
    host.showDots.set(false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-prev]')).toBeNull();
    expect(fixture.nativeElement.querySelector('[data-next]')).toBeNull();
    expect(dots()).toHaveLength(0);
    // Slide counter still reflects position via the screen-reader live region.
    expect(fixture.nativeElement.textContent).toContain('1 de 3');
  });

  it('advances on pointer drag through real DOM events', () => {
    pointer('pointerdown', 200);
    pointer('pointermove', 100);
    fixture.detectChanges();
    expect(host.index()).toBe(1);

    pointer('pointerdown', 100);
    pointer('pointermove', 200);
    fixture.detectChanges();
    expect(host.index()).toBe(0);

    // pointerup resets the swipe state so a subsequent move is ignored.
    pointer('pointerdown', 100);
    pointer('pointerup', 100);
    pointer('pointermove', 0);
    fixture.detectChanges();
    expect(host.index()).toBe(0);
  });

  it('ignores pointer interaction while a drag is not active or below the threshold', () => {
    pointer('pointermove', 0);
    fixture.detectChanges();
    expect(host.index()).toBe(0);

    pointer('pointerdown', 200);
    pointer('pointermove', 180);
    fixture.detectChanges();
    expect(host.index()).toBe(0);
  });

  it('ignores pointer drags when swipeable is disabled', () => {
    host.swipeable.set(false);
    fixture.detectChanges();

    pointer('pointerdown', 200);
    pointer('pointermove', 100);
    fixture.detectChanges();

    expect(host.index()).toBe(0);
  });

  it('ignores navigation when there are no slides', () => {
    host.slides.set([]);
    fixture.detectChanges();

    nextButton().click();
    fixture.detectChanges();
    expect(host.index()).toBe(0);

    prevButton().click();
    fixture.detectChanges();
    expect(host.index()).toBe(0);
  });

  it('clamps previous navigation at the first slide when loop is disabled', () => {
    host.loop.set(false);
    fixture.detectChanges();

    const cast = component as unknown as { prev(): void };
    host.index.set(0);
    cast.prev();
    fixture.detectChanges();
    expect(host.index()).toBe(0);

    host.index.set(1);
    fixture.detectChanges();
    cast.prev();
    fixture.detectChanges();
    expect(host.index()).toBe(0);
  });

  it('ignores goTo with an out-of-range slide index', () => {
    host.index.set(1);
    fixture.detectChanges();

    const cast = component as unknown as { goTo(slide: number): void };
    cast.goTo(-1);
    cast.goTo(3);
    fixture.detectChanges();

    expect(host.index()).toBe(1);
  });

  it('pauses autoplay on hover and resumes on leave', () => {
    vi.useFakeTimers();
    host.autoplay.set(true);
    fixture.detectChanges();

    vi.advanceTimersByTime(1000);
    expect(host.index()).toBe(1);

    region().dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    vi.advanceTimersByTime(1000);
    expect(host.index()).toBe(1);

    region().dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    vi.advanceTimersByTime(1000);
    expect(host.index()).toBe(2);

    vi.useRealTimers();
  });

  it('falls back to a minimum autoplay interval when the configured value is invalid', () => {
    vi.useFakeTimers();
    host.interval.set('abc');
    host.autoplay.set(true);
    fixture.detectChanges();

    vi.advanceTimersByTime(500);
    expect(host.index()).toBe(1);

    vi.useRealTimers();
  });
});
