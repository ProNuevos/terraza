import { afterNextRender, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { ContentStore } from '../core/content/content.store';
import { MediaLibrary } from '../core/content/media.library';

@Component({
  selector: 'app-login-dialog',
  templateUrl: './login-dialog.html',
})
export class LoginDialog {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly media = inject(MediaLibrary);
  protected readonly content = inject(ContentStore).published;
  protected readonly showPassword = signal(false);
  protected readonly capsLock = signal(false);
  protected readonly error = signal('');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal?.());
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
    this.close();
    this.router.navigateByUrl('/admin');
  }

  protected close(): void {
    this.auth.loginOpen.set(false);
  }
}
