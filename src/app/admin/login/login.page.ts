import { Component, inject, signal, ViewEncapsulation } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ContentStore } from '../../core/content/content.store';
import { MediaLibrary } from '../../core/content/media.library';
import { PwaService } from '../../core/pwa/pwa.service';

@Component({
  imports: [RouterLink],
  templateUrl: './login.page.html',
  styleUrl: '../../../styles/admin.css',
  encapsulation: ViewEncapsulation.None,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly pwa = inject(PwaService);
  protected readonly media = inject(MediaLibrary);
  protected readonly content = inject(ContentStore).published;
  protected readonly showPassword = signal(false);
  protected readonly capsLock = signal(false);
  protected readonly error = signal('');

  constructor() {
    if (this.auth.isAuthenticated()) {
      this.router.navigateByUrl('/admin', { replaceUrl: true });
    }
  }

  protected checkCaps(event: KeyboardEvent): void {
    this.capsLock.set(event.getModifierState?.('CapsLock') ?? false);
  }

  protected submit(event: Event, user: string, password: string): void {
    event.preventDefault();
    if (!this.auth.login(user, password)) {
      this.error.set('Usuario o contraseña incorrectos.');
      return;
    }
    this.router.navigateByUrl('/admin', { replaceUrl: true });
  }
}
