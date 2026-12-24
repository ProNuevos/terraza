import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { ContentStore } from '../core/content/content.store';
import { MediaLibrary } from '../core/content/media.library';
import { ADMIN_PAGES } from './admin.pages';
import { ConfirmDialog, ConfirmService } from './shared/confirm';

const DESKTOP_WIDTH = 1280;
const MOBILE_WIDTH = 390;
const DESKTOP_MAX_HEIGHT = 900;

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ConfirmDialog],
  templateUrl: './admin-shell.html',
})
export class AdminShell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  protected readonly store = inject(ContentStore);
  protected readonly media = inject(MediaLibrary);
  protected readonly pages = ADMIN_PAGES;

  protected readonly page = toSignal(this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    startWith(null),
    map(() => ADMIN_PAGES.find(page => this.router.url.startsWith(`/admin/${page.path}`)) ?? ADMIN_PAGES[0]),
  ), { requireSync: true });

  protected readonly menuOpen = signal(false);
  protected readonly previewOpen = signal(false);
  protected readonly device = signal<'desktop' | 'mobile'>('mobile');
  protected readonly frame = signal({ width: MOBILE_WIDTH, height: 700, scale: 1 });
  protected readonly notice = signal('');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(() => this.fit());
      observer.observe(this.stage().nativeElement);
      destroy.onDestroy(() => observer.disconnect());
    });
  }

  protected setDevice(device: 'desktop' | 'mobile'): void {
    this.device.set(device);
    this.fit();
  }

  protected async publish(): Promise<void> {
    if (await this.store.publish()) {
      this.notice.set('Publicado. La web ya muestra los cambios.');
      setTimeout(() => this.notice.set(''), 4000);
    }
  }

  protected async discard(): Promise<void> {
    if (await this.confirm.ask('Se perderán los cambios sin publicar.', 'Descartar')) {
      await this.store.discard();
    }
  }

  protected logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }

  private fit(): void {
    const { clientWidth, clientHeight } = this.stage().nativeElement;
    if (!clientWidth || !clientHeight) {
      return;
    }
    const width = this.device() === 'mobile' ? MOBILE_WIDTH : DESKTOP_WIDTH;
    const scale = Math.min(1, clientWidth / width);
    this.frame.set({ width, height: Math.min(clientHeight / scale, DESKTOP_MAX_HEIGHT), scale });
  }
}
