import { TestBed } from '@angular/core/testing';
import { ContentRepository, LocalContentRepository } from '../../core/content/content.repository';
import { ContentStore } from '../../core/content/content.store';
import { MediaStore, MemoryMediaStore } from '../../core/content/media.store';
import { ConfirmService } from '../shared/confirm';
import { MenuPage } from './menu.page';

describe('MenuPage', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        { provide: ContentRepository, useClass: LocalContentRepository },
        { provide: MediaStore, useClass: MemoryMediaStore },
      ],
    });
  });

  it('adds, reorders and deletes categories and products', async () => {
    const fixture = TestBed.createComponent(MenuPage);
    const element = fixture.nativeElement as HTMLElement;
    const store = TestBed.inject(ContentStore);
    const confirm = TestBed.inject(ConfirmService);
    const click = async (selector: string) => {
      element.querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
    };
    const categories = () => store.draft().menu.categories;
    await fixture.whenStable();

    await click('.ad-add-category');
    expect(categories().length).toBe(6);
    await click('.ad-add-item');
    expect(categories()[5].items[0].name).toBe('Nuevo producto');

    await click('.ad-remove-item');
    confirm.answer(true);
    await fixture.whenStable();
    expect(categories()[5].items).toEqual([]);

    await click('.ad-remove-category');
    confirm.answer(false);
    await fixture.whenStable();
    expect(categories().length).toBe(6);

    await click('.ad-tabs button');
    await click('.ad-item [aria-label="Bajar"]');
    expect(categories()[0].items[1].name).toBe('Negroni de la Casa');
  });
});
