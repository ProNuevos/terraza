import { TestBed } from '@angular/core/testing';
import { ContentRepository, LocalContentRepository } from '../../core/content/content.repository';
import { ContentStore } from '../../core/content/content.store';
import { DialogService } from '../shared/dialog.service';
import { AppearancePage } from './appearance.page';

describe('AppearancePage', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        { provide: ContentRepository, useClass: LocalContentRepository },
        { provide: DialogService, useValue: { confirm: async () => true, saved: async () => {} } },
      ],
    });
  });

  it('applies a palette keeping the fonts and ignores invalid codes', async () => {
    const fixture = TestBed.createComponent(AppearancePage);
    const element = fixture.nativeElement as HTMLElement;
    const theme = () => TestBed.inject(ContentStore).draft().theme;
    await fixture.whenStable();

    element.querySelectorAll<HTMLButtonElement>('.ad-palette')[1].click();
    await fixture.whenStable();
    expect(theme().accent).toBe('#E4451F');
    expect(theme().headingFont).toBe('Fraunces');

    const code = element.querySelector<HTMLInputElement>('.ad-hex')!;
    code.value = 'verde';
    code.dispatchEvent(new Event('change'));
    expect(theme().primary).toBe('#FFB347');
    code.value = '00ff00';
    code.dispatchEvent(new Event('change'));
    expect(theme().primary).toBe('#00ff00');
  });
});
