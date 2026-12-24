import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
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

  it('sends visitors without a session to the login route', () => {
    const run = () => TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));
    expect(String(run())).toBe('/admin/login');
    TestBed.inject(AuthService).login('geidis', 'Geidis.123');
    expect(run()).toBe(true);
  });

  it('opens the panel with Ctrl+Alt+A', () => {
    TestBed.createComponent(App);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA', ctrlKey: true }));
    expect(navigate).not.toHaveBeenCalled();
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA', ctrlKey: true, altKey: true }));
    expect(navigate).toHaveBeenCalledWith('/admin');
  });
});
