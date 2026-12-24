import { afterNextRender, DestroyRef, Directive, ElementRef, inject, input, effect, signal } from '@angular/core';

export const isPreview = () => new URLSearchParams(location.search).has('preview');

function whenVisible(element: Element, threshold: number, action: () => void): () => void {
  if (typeof IntersectionObserver === 'undefined' || isPreview()) {
    action();
    return () => {};
  }
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      action();
    }
  }, { threshold });
  observer.observe(element);
  return () => observer.disconnect();
}

@Directive({ selector: '[appReveal]', host: { class: 'reveal' } })
export class RevealDirective {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => destroy.onDestroy(whenVisible(element, 0.12, () => element.classList.add('visible'))));
  }
}

@Directive({ selector: '[appCountUp]' })
export class CountUpDirective {
  readonly appCountUp = input.required<number>();
  private readonly seen = signal(false);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => destroy.onDestroy(whenVisible(element, 0.5, () => this.seen.set(true))));

    effect(onCleanup => {
      const end = this.appCountUp();
      let current = this.seen() && !isPreview() && typeof IntersectionObserver !== 'undefined' ? 0 : end;
      element.textContent = `${current}+`;
      if (current >= end) {
        return;
      }
      const step = Math.max(1, Math.round(end / 60));
      const timer = window.setInterval(() => {
        current = Math.min(current + step, end);
        element.textContent = `${current}+`;
        if (current >= end) {
          window.clearInterval(timer);
        }
      }, 25);
      onCleanup(() => window.clearInterval(timer));
    });
  }
}
