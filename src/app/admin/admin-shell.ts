import { Component, inject, signal, ViewEncapsulation } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { ContentStore } from '../core/content/content.store';
import { MediaLibrary } from '../core/content/media.library';
import { PwaService } from '../core/pwa/pwa.service';
import { ADMIN_GROUPS, ADMIN_PAGES } from './admin.pages';
import { ConfirmDialog, ConfirmService } from './shared/confirm';
import { Device, DeviceFrame } from './shared/device-frame';
import { Icon } from './shared/icon';

const SIDEBAR = 'taita.sidebar';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ConfirmDialog, DeviceFrame, Icon],
  templateUrl: './admin-shell.html',
  styleUrl: '../../styles/admin.css',
  encapsulation: ViewEncapsulation.None,
  host: { '(document:keydown.escape)': 'closeOverlays()' },
})
export class AdminShell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  protected readonly store = inject(ContentStore);
  protected readonly media = inject(MediaLibrary);
  protected readonly pwa = inject(PwaService);
  protected readonly groups = ADMIN_GROUPS;

  readonly collapsed = signal(localStorage.getItem(SIDEBAR) === 'collapsed');
  readonly drawerOpen = signal(false);
  readonly device = signal<Device>('mobile');
  protected readonly previewOpen = signal(false);
  protected readonly notice = signal('');

  protected readonly page = toSignal(this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    startWith(null),
    map(() => {
      this.drawerOpen.set(false);
      return ADMIN_PAGES.find(page => this.router.url.startsWith(`/admin/${page.path}`)) ?? ADMIN_PAGES[0];
    }),
  ), { requireSync: true });

  toggleSidebar(): void {
    if (!(window.matchMedia?.('(min-width: 1024px)').matches ?? true)) {
      this.drawerOpen.update(open => !open);
      return;
    }
    this.collapsed.update(value => !value);
    localStorage.setItem(SIDEBAR, this.collapsed() ? 'collapsed' : 'open');
  }

  protected closeOverlays(): void {
    this.drawerOpen.set(false);
    this.previewOpen.set(false);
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
    this.router.navigateByUrl('/admin/login');
  }
}
