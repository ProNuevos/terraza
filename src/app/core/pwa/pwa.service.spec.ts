import { TestBed } from '@angular/core/testing';
import { isAdminUrl, PwaService } from './pwa.service';

describe('PwaService', () => {
  it('offers the installable app only on admin routes', () => {
    expect(['/admin', '/admin/carta', '/admin?x=1'].every(isAdminUrl)).toBe(true);
    expect(['/', '/administracion', '/?preview=1'].some(isAdminUrl)).toBe(false);
    const pwa = TestBed.inject(PwaService);
    const manifests = () => document.head.querySelectorAll('link[rel=manifest]').length;
    pwa.apply('/admin/login');
    pwa.apply('/admin/carta');
    expect(manifests()).toBe(1);
    pwa.apply('/');
    expect(manifests()).toBe(0);
  });
});
