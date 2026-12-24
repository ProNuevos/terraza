import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, input, signal } from '@angular/core';

const SIZES = {
  mobile: { width: 388, height: 800 },
  desktop: { width: 1296, height: 946 },
};

export type Device = keyof typeof SIZES;

@Component({
  selector: 'app-device-frame',
  template: `
    <div class="dev" [class.dev-phone]="device() === 'mobile'" [class.dev-pc]="device() === 'desktop'"
         [style.width.px]="size().width" [style.height.px]="size().height"
         [style.transform]="'translate(-50%, -50%) scale(' + scale() + ')'">
      <div class="dev-body">
        @if (device() === 'mobile') {
          <div class="dev-status" aria-hidden="true">
            <span>{{ time }}</span>
            <i class="dev-camera"></i>
            <span class="dev-signals">
              <svg viewBox="0 0 16 12"><path d="M0 12h2.5V8H0zM4.5 12H7V5.500H4.500zM9 12h2.500V3H9zM13.500 12H16V0h-2.500z"/></svg>
              <svg viewBox="0 0 16 12"><path d="M8 12 0 3.500a11.500 11.500 0 0 1 16 0z"/></svg>
              <svg viewBox="0 0 24 12"><rect x=".5" y=".5" width="20" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="2.500" y="2.500" width="14" height="7" rx="1.500"/><path d="M22 4h2v4h-2z"/></svg>
            </span>
          </div>
        } @else {
          <div class="dev-browser" aria-hidden="true">
            <i></i><i></i><i></i>
            <span>{{ address }}</span>
          </div>
        }
        <iframe src="/?preview=1" title="Vista previa de la web"></iframe>
        @if (device() === 'mobile') {
          <div class="dev-nav" aria-hidden="true">
            <svg viewBox="0 0 20 20"><path d="M5 4v12M10 4v12M15 4v12"/></svg>
            <svg viewBox="0 0 20 20"><rect x="3.500" y="3.500" width="13" height="13" rx="4.500"/></svg>
            <svg viewBox="0 0 20 20"><path d="M13 4 6 10l7 6"/></svg>
          </div>
        }
      </div>
      @if (device() === 'desktop') {<div class="dev-stand" aria-hidden="true"></div>}
    </div>
  `,
  host: { class: 'ad-stage' },
})
export class DeviceFrame {
  readonly device = input.required<Device>();
  protected readonly size = computed(() => SIZES[this.device()]);
  protected readonly time = new Date().toLocaleTimeString('es-UY', { hour: '2-digit', minute: '2-digit', hour12: false });
  protected readonly address = location.host;
  private readonly available = signal({ width: 0, height: 0 });
  protected readonly scale = computed(() => {
    const { width, height } = this.available();
    return width && height ? Math.min(1, width / this.size().width, height / this.size().height) : 0.5;
  });

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(() => this.available.set({ width: element.clientWidth, height: element.clientHeight }));
      observer.observe(element);
      destroy.onDestroy(() => observer.disconnect());
    });
  }
}
