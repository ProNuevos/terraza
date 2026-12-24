import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { App } from '../../app';
import { AuthService } from './auth.service';
import { authGuard } from './auth.guard';

describe('admin access', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('accepts only the configured credentials and keeps the session', () => {
    const auth = TestBed.inject(AuthService);
    expect(auth.login('geidis', 'mal')).toBe(false);
    expect(auth.login('otro', 'Geidis.123')).toBe(false);
    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.login(' Geidis ', 'Geidis.123')).toBe(true);
    expect(sessionStorage.getItem('taita.session')).toBeTruthy();
    auth.logout();
    expect(auth.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('taita.session')).toBeNull();
  });

  it('asks for login when the panel is opened without a session', () => {
    const result = TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));
    expect(result instanceof UrlTree).toBe(true);
    expect(TestBed.inject(AuthService).loginOpen()).toBe(true);
    TestBed.inject(AuthService).login('geidis', 'Geidis.123');
    expect(TestBed.runInInjectionContext(() => authGuard({} as never, {} as never))).toBe(true);
  });

  it('opens the login with Ctrl+Alt+A', () => {
    TestBed.createComponent(App);
    const auth = TestBed.inject(AuthService);
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA', ctrlKey: true }));
    expect(auth.loginOpen()).toBe(false);
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA', ctrlKey: true, altKey: true }));
    expect(auth.loginOpen()).toBe(true);
  });
});
