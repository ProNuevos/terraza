import { Injectable, signal } from '@angular/core';

const SESSION = 'taita.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly state = signal(sessionStorage.getItem(SESSION) === 'active');
  readonly isAuthenticated = this.state.asReadonly();
  readonly loginOpen = signal(false);

  login(user: string, password: string): boolean {
    // Solo local: sin backend estas credenciales son visibles en el código y no protegen nada.
    const valid = user.trim().toLowerCase() === 'geidis' && password === 'Geidis.123';
    if (valid) {
      sessionStorage.setItem(SESSION, 'active');
      this.state.set(true);
    }
    return valid;
  }

  logout(): void {
    sessionStorage.removeItem(SESSION);
    this.state.set(false);
  }
}
