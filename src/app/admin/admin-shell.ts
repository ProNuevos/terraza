import { Component, effect, inject, signal, untracked, ViewEncapsulation } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { ContentStore } from '../core/content/content.store';
import { MediaLibrary } from '../core/content/media.library';
import { PwaService } from '../core/pwa/pwa.service';
import { ADMIN_GROUPS, ADMIN_PAGES } from './admin.pages';
import { DialogService } from './shared/dialog.service';
import { Device, DeviceFrame } from './shared/device-frame';
import { Icon } from './shared/icon';

const SIDEBAR = 'taita.sidebar';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DeviceFrame, Icon],
  templateUrl: './admin-shell.html',
  styleUrls: ['../../styles/admin.css', '../../styles/alerts.css'],
  encapsulation: ViewEncapsulation.None,
  host: { '(document:keydown.escape)': 'closeOverlays()' },
})
export class AdminShell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);
  protected readonly store = inject(ContentStore);
  protected readonly media = inject(MediaLibrary);
  protected readonly pwa = inject(PwaService);
  protected readonly groups = ADMIN_GROUPS;

  readonly collapsed = signal(localStorage.getItem(SIDEBAR) === 'collapsed');
  readonly drawerOpen = signal(false);
  readonly device = signal<Device>('mobile');
  protected readonly previewOpen = signal(false);

  protected readonly page = toSignal(this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    startWith(null),
    map(() => {
      this.drawerOpen.set(false);
      return ADMIN_PAGES.find(page => this.router.url.startsWith(`/admin/${page.path}`)) ?? ADMIN_PAGES[0];
    }),
  ), { requireSync: true });

  constructor() {
    this.report('No se pudo guardar', this.store.error);
    this.report('Problema con las fotos', this.media.error);
  }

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
    if (!await this.dialog.confirm({ title: '¿Publicar los cambios?', text: 'La web pública los mostrará de inmediato.', action: 'Publicar', tone: 'primary' })) {
      return;
    }
    if (await this.store.publish()) {
      this.dialog.success('Publicado. La web ya muestra los cambios.');
    } else {
      this.dialog.error('No se pudo publicar', this.store.error());
    }
  }

  protected async discard(): Promise<void> {
    if (await this.dialog.confirm({ title: '¿Descartar los cambios?', text: 'Se perderá todo lo que no publicaste.', action: 'Descartar' })) {
      await this.store.discard();
      await this.dialog.saved('Cambios descartados');
    }
  }

  protected async logout(): Promise<void> {
    if (await this.dialog.confirm({ title: '¿Cerrar sesión?', text: 'El borrador queda guardado en este navegador.', action: 'Cerrar sesión', tone: 'primary' })) {
      this.auth.logout();
      await this.router.navigateByUrl('/admin/login');
      this.dialog.success('Sesión cerrada');
    }
  }

  private report(title: string, error: () => string): void {
    effect(() => {
      const message = error();
      if (message) {
        untracked(() => this.dialog.error(title, message));
      }
    });
  }
}
