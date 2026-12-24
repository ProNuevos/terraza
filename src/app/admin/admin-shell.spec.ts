import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ContentRepository, LocalContentRepository } from '../core/content/content.repository';
import { MediaStore, MemoryMediaStore } from '../core/content/media.store';
import { AdminShell } from './admin-shell';

describe('AdminShell', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'admin/carta', children: [] }]),
        { provide: ContentRepository, useClass: LocalContentRepository },
        { provide: MediaStore, useClass: MemoryMediaStore },
      ],
    });
  });

  const desktop = (matches: boolean) => window.matchMedia = () => ({ matches }) as MediaQueryList;

  it('collapses the sidebar on desktop and remembers it', async () => {
    desktop(true);
    const fixture = TestBed.createComponent(AdminShell);
    await fixture.whenStable();
    fixture.componentInstance.toggleSidebar();
    expect(fixture.componentInstance.collapsed()).toBe(true);
    expect(TestBed.createComponent(AdminShell).componentInstance.collapsed()).toBe(true);
  });

  it('opens a drawer on small screens and closes it after navigating', async () => {
    desktop(false);
    const fixture = TestBed.createComponent(AdminShell);
    await fixture.whenStable();
    fixture.componentInstance.toggleSidebar();
    expect(fixture.componentInstance.drawerOpen()).toBe(true);
    expect(fixture.componentInstance.collapsed()).toBe(false);
    await TestBed.inject(Router).navigateByUrl('/admin/carta');
    expect(fixture.componentInstance.drawerOpen()).toBe(false);
  });

  it('switches the preview between phone and desktop frames', async () => {
    const fixture = TestBed.createComponent(AdminShell);
    const element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    expect(element.querySelector('.dev-phone .dev-nav')).toBeTruthy();
    fixture.componentInstance.device.set('desktop');
    await fixture.whenStable();
    expect(element.querySelector('.dev-pc .dev-browser')).toBeTruthy();
    expect(element.querySelector('.dev-nav')).toBeNull();
  });
});
