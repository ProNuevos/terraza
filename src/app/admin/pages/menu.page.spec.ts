import { TestBed } from '@angular/core/testing';
import { ContentRepository, LocalContentRepository } from '../../core/content/content.repository';
import { ContentStore } from '../../core/content/content.store';
import { MediaStore, MemoryMediaStore } from '../../core/content/media.store';
import { DialogService } from '../shared/dialog.service';
import { MenuPage } from './menu.page';

describe('MenuPage', () => {
  let answer = true;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        { provide: ContentRepository, useClass: LocalContentRepository },
        { provide: MediaStore, useClass: MemoryMediaStore },
        { provide: DialogService, useValue: { confirm: async () => answer, saved: async () => {} } },
      ],
    });
  });

  it('marks, orders and unmarks house specialties', async () => {
    const fixture = TestBed.createComponent(MenuPage);
    const element = fixture.nativeElement as HTMLElement;
    const store = TestBed.inject(ContentStore);
    const click = async (selector: string, index = 0) => {
      element.querySelectorAll<HTMLButtonElement>(selector)[index].click();
      await fixture.whenStable();
    };
    await fixture.whenStable();

    await click('.ad-crown', 0);
    await click('.ad-crown', 1);
    expect(store.draft().menu.specialOrder).toEqual(['cocteles-1', 'cocteles-2']);
    await click('.ad-special [aria-label="Antes"]', 1);
    expect(store.draft().menu.specialOrder).toEqual(['cocteles-2', 'cocteles-1']);
    await click('.ad-special .ad-btn-text-danger', 0);
    expect(store.draft().menu.specialOrder).toEqual(['cocteles-1']);
    expect(store.draft().menu.categories[0].items[1].special).toBe(false);
  });

  it('adds, reorders and deletes categories and products', async () => {
    const fixture = TestBed.createComponent(MenuPage);
    const element = fixture.nativeElement as HTMLElement;
    const store = TestBed.inject(ContentStore);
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
    expect(categories()[5].items).toEqual([]);

    answer = false;
    await click('.ad-remove-category');
    expect(categories().length).toBe(6);

    await click('.ad-tabs button');
    await click('.ad-item [aria-label="Bajar"]');
    expect(categories()[0].items[1].name).toBe('Negroni de la Casa');
  });
});
