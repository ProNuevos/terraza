import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { LoginDialog } from './auth/login-dialog';
import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LoginDialog],
  host: { '(document:keydown)': 'onKey($event)' },
  template: `
    <router-outlet />
    @if (auth.loginOpen()) {
      <app-login-dialog />
    }
  `,
})
export class App {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected onKey(event: KeyboardEvent): void {
    if (!event.ctrlKey || !event.altKey || event.code !== 'KeyA') {
      return;
    }
    event.preventDefault();
    if (this.auth.isAuthenticated()) {
      this.router.navigateByUrl('/admin');
    } else {
      this.auth.loginOpen.set(true);
    }
  }
}
