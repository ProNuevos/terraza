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

  it('creates and edits categories and products only when the modal is saved', async () => {
    const fixture = TestBed.createComponent(MenuPage);
    const element = fixture.nativeElement as HTMLElement;
    const store = TestBed.inject(ContentStore);
    const click = async (selector: string) => {
      element.querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
    };
    const type = async (value: string) => {
      const input = element.querySelector<HTMLInputElement>('.ad-modal input.ad-input')!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const categories = () => store.draft().menu.categories;
    await fixture.whenStable();

    await click('.ad-add-category');
    expect(element.querySelector<HTMLButtonElement>('.ad-modal-save')!.disabled).toBe(true);
    expect(categories().length).toBe(5);
    await type('Postres nuevos');
    await click('.ad-modal-save');
    expect(categories().length).toBe(6);
    expect(element.querySelector('.ad-modal')).toBeNull();

    await click('.ad-add-item');
    await type('Flan');
    await click('.ad-modal-cancel');
    expect(categories()[5].items).toEqual([]);

    await click('.ad-add-item');
    await type('Flan');
    await click('.ad-modal-save');
    expect(categories()[5].items[0].name).toBe('Flan');

    await click('.ad-edit-item');
    await type('Flan casero');
    answer = false;
    await click('.ad-modal-cancel');
    expect(element.querySelector('.ad-modal')).not.toBeNull();
    expect(categories()[5].items[0].name).toBe('Flan');
    await click('.ad-modal-save');
    expect(categories()[5].items[0].name).toBe('Flan casero');

    await click('.ad-remove-item');
    expect(categories()[5].items.length).toBe(1);
    await click('.ad-remove-category');
    expect(categories().length).toBe(6);
    answer = true;
    await click('.ad-edit-item');
    await click('.ad-modal-delete');
    expect(categories()[5].items).toEqual([]);
    expect(element.querySelector('.ad-modal')).toBeNull();

    await click('.ad-tabs button');
    await click('.ad-item [aria-label="Bajar"]');
    expect(categories()[0].items[1].name).toBe('Negroni de la Casa');
  });
});
