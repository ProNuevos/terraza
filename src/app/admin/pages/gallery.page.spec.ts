import { TestBed } from '@angular/core/testing';
import { ContentRepository, LocalContentRepository } from '../../core/content/content.repository';
import { ContentStore } from '../../core/content/content.store';
import { MediaStore, MemoryMediaStore } from '../../core/content/media.store';
import { DialogService } from '../shared/dialog.service';
import { GalleryPage } from './gallery.page';

describe('GalleryPage', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        { provide: ContentRepository, useClass: LocalContentRepository },
        { provide: MediaStore, useClass: MemoryMediaStore },
        { provide: DialogService, useValue: { confirm: async () => true, saved: async () => {} } },
      ],
    });
  });

  it('adds, edits and removes photos and cards from modals', async () => {
    const fixture = TestBed.createComponent(GalleryPage);
    const element = fixture.nativeElement as HTMLElement;
    const store = TestBed.inject(ContentStore);
    const click = async (selector: string) => {
      element.querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
    };
    const gallery = () => store.draft().gallery;
    const photos = gallery().images.length;
    const spaces = gallery().spaces.length;
    await fixture.whenStable();

    await click('.ad-add-photo');
    expect(element.querySelector<HTMLButtonElement>('.ad-modal-save')!.disabled).toBe(true);
    await click('.ad-modal-cancel');
    expect(gallery().images.length).toBe(photos);

    await click('.ad-edit-photo');
    await click('.ad-modal-delete');
    expect(gallery().images.length).toBe(photos - 1);

    await click('.ad-add-space');
    expect(element.querySelector<HTMLButtonElement>('.ad-modal-save')!.disabled).toBe(true);
    await click('.ad-modal-cancel');
    await click('.ad-edit-space');
    await click('.ad-modal-delete');
    expect(gallery().spaces.length).toBe(spaces - 1);
  });
});
