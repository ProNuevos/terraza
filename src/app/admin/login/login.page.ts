import { Component, inject, signal, ViewEncapsulation } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ContentStore } from '../../core/content/content.store';
import { MediaLibrary } from '../../core/content/media.library';
import { PwaService } from '../../core/pwa/pwa.service';
import { DialogService } from '../shared/dialog.service';
import { Icon } from '../shared/icon';

@Component({
  imports: [RouterLink, Icon],
  templateUrl: './login.page.html',
  styleUrls: ['../../../styles/admin.css', '../../../styles/alerts.css'],
  encapsulation: ViewEncapsulation.None,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);
  protected readonly pwa = inject(PwaService);
  protected readonly media = inject(MediaLibrary);
  protected readonly content = inject(ContentStore).published;
  protected readonly showPassword = signal(false);
  protected readonly capsLock = signal(false);
  protected readonly error = signal('');
  protected readonly shaking = signal(false);

  constructor() {
    if (this.auth.isAuthenticated()) {
      this.router.navigateByUrl('/admin', { replaceUrl: true });
    }
  }

  protected checkCaps(event: KeyboardEvent): void {
    this.capsLock.set(event.getModifierState?.('CapsLock') ?? false);
  }

  protected async submit(event: Event, user: string, password: string): Promise<void> {
    event.preventDefault();
    if (!this.auth.login(user, password)) {
      this.error.set('Usuario o contraseña incorrectos.');
      this.shaking.set(true);
      return;
    }
    await this.router.navigateByUrl('/admin', { replaceUrl: true });
    this.dialog.success('Sesión iniciada');
  }
}
