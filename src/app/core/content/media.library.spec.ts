import { TestBed } from '@angular/core/testing';
import { ContentRepository, LocalContentRepository } from './content.repository';
import { ContentStore } from './content.store';
import { ImageProcessor, MediaLibrary } from './media.library';
import { MediaStore, MemoryMediaStore } from './media.store';

describe('MediaLibrary', () => {
  let library: MediaLibrary;
  let store: ContentStore;

  beforeEach(async () => {
    localStorage.clear();
    URL.createObjectURL = () => 'blob:fake';
    URL.revokeObjectURL = () => {};
    TestBed.configureTestingModule({
      providers: [
        { provide: ContentRepository, useClass: LocalContentRepository },
        { provide: MediaStore, useClass: MemoryMediaStore },
        { provide: ImageProcessor, useValue: { process: async (file: Blob) => file } },
      ],
    });
    library = TestBed.inject(MediaLibrary);
    store = TestBed.inject(ContentStore);
    await store.init();
    await library.init();
  });

  const file = () => new File(['x'], 'foto.png', { type: 'image/png' });

  it('stores uploads and resolves their references', async () => {
    const ref = await library.upload(file());
    expect(ref.startsWith('media:')).toBe(true);
    expect(library.url(ref)).toBe('blob:fake');
    expect(library.url('/images/beer.jpg')).toBe('/images/beer.jpg');
    expect(library.url('media:missing')).toBe('');
  });

  it('blocks removing a photo used in the draft or the published site', async () => {
    const ref = await library.upload(file());
    await store.update(d => d.business.logo = ref);
    await store.publish();
    await store.update(d => d.business.logo = '');
    await expect(library.remove(library.items()[0].id)).rejects.toThrow('en uso');
    await store.publish();
    await library.remove(library.items()[0].id);
    expect(library.items()).toEqual([]);
  });

  it('rejects files that are not images', async () => {
    await expect(library.upload(new File(['x'], 'a.txt', { type: 'text/plain' }))).rejects.toThrow();
  });
});
