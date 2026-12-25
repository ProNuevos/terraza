import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, afterRenderEffect, Component, computed, contentChild, DestroyRef, effect, ElementRef, inject, input, signal, TemplateRef, untracked, viewChild } from '@angular/core';

@Component({
  selector: 'app-carousel',
  imports: [NgTemplateOutlet],
  templateUrl: './carousel.html',
  host: { class: 'block' },
})
export class Carousel<T extends { id: string }> {
  readonly items = input.required<readonly T[]>();
  readonly label = input.required<string>();
  readonly align = input<'start' | 'center'>('start');
  readonly autoplay = input(0);

  protected readonly template = contentChild.required<TemplateRef<{ $implicit: T }>>(TemplateRef);
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly key = computed(() => this.items().map(item => item.id).join());
  protected readonly stops = signal<number[]>([]);
  private readonly position = signal(0);
  protected readonly current = computed(() => Math.max(0, Math.min(this.position(), this.stops().length - 1)));
  private readonly touched = signal(false);
  protected readonly hovering = signal(false);
  private readonly visible = signal(false);
  private readonly motion = signal(false);
  protected readonly playing = computed(() =>
    this.autoplay() > 0 && this.motion() && this.visible() && !this.touched() && !this.hovering() && this.stops().length > 1);

  constructor() {
    const destroy = inject(DestroyRef);
    afterRenderEffect(() => {
      this.key();
      untracked(() => {
        this.track().nativeElement.scrollLeft = 0;
        this.position.set(0);
        this.measure();
      });
    });
    // Restarting on every move keeps the timer in step with the progress bar of the active dot.
    effect(onCleanup => {
      if (!this.playing()) {
        return;
      }
      this.current();
      const timer = setInterval(() => document.hidden || this.go(this.current() + 1), this.autoplay());
      onCleanup(() => clearInterval(timer));
    });
    afterNextRender(() => {
      this.motion.set(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      if (typeof IntersectionObserver !== 'undefined') {
        const watcher = new IntersectionObserver(([entry]) => this.visible.set(entry.isIntersecting), { threshold: .3 });
        watcher.observe(this.track().nativeElement);
        destroy.onDestroy(() => watcher.disconnect());
      }
      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(() => this.measure());
        observer.observe(this.track().nativeElement);
        destroy.onDestroy(() => observer.disconnect());
      }
    });
  }

  // Once the visitor takes control the carousel stops moving on its own.
  protected stop(): void {
    this.touched.set(true);
  }

  protected step(delta: number, event?: Event): void {
    event?.preventDefault();
    this.stop();
    this.go(this.current() + delta);
  }

  protected sync(): void {
    const left = this.track().nativeElement.scrollLeft;
    const distances = this.stops().map(stop => Math.abs(stop - left));
    this.position.set(distances.indexOf(Math.min(...distances)));
  }

  private go(index: number): void {
    const total = this.stops().length;
    if (!total) {
      return;
    }
    const next = (index + total) % total;
    this.position.set(next);
    this.track().nativeElement.scrollTo?.({ left: this.stops()[next], behavior: 'smooth' });
  }

  // Dots and arrows follow the scroll positions that can really be reached, not the number of items.
  private measure(): void {
    const track = this.track().nativeElement;
    const slides = [...track.children] as HTMLElement[];
    if (!track.clientWidth) {
      this.stops.set(slides.map((_, index) => index));
      return;
    }
    const max = track.scrollWidth - track.clientWidth;
    const padding = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const stops = slides
      .map(slide => this.align() === 'center' ? slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2 : slide.offsetLeft - padding)
      .map(left => Math.round(Math.max(0, Math.min(left, max))));
    this.stops.set(stops.filter((left, index) => !index || left - stops[index - 1] > 2));
  }
}
