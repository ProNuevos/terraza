import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ContentRepository, LocalContentRepository } from '../core/content/content.repository';
import { MediaStore, MemoryMediaStore } from '../core/content/media.store';
import { AdminShell } from './admin-shell';
import { ContentStore } from '../core/content/content.store';
import { DialogService } from './shared/dialog.service';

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

  it('publishes and discards only after confirming', async () => {
    let answer = false;
    TestBed.overrideProvider(DialogService, { useValue: { confirm: async () => answer, success: () => {}, saved: async () => {}, error: () => {} } });
    const fixture = TestBed.createComponent(AdminShell);
    const store = TestBed.inject(ContentStore);
    const click = async (selector: string) => {
      (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
    };
    await store.update(draft => draft.business.name = 'Otro');
    await fixture.whenStable();

    await click('.ad-publish-btn');
    await click('.ad-publish .ad-btn-ghost');
    expect(store.published().business.name).not.toBe('Otro');
    expect(store.draft().business.name).toBe('Otro');

    answer = true;
    await click('.ad-publish-btn');
    expect(store.published().business.name).toBe('Otro');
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
