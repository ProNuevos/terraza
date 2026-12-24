import { TestBed } from '@angular/core/testing';
import { BackupService } from './backup.service';
import { ContentRepository, LocalContentRepository } from './content.repository';
import { ContentStore } from './content.store';
import { ImageProcessor, MediaLibrary } from './media.library';
import { MediaStore, MemoryMediaStore } from './media.store';

describe('BackupService', () => {
  beforeEach(() => {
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
  });

  it('round-trips content and photos into the draft', async () => {
    const store = TestBed.inject(ContentStore);
    const media = TestBed.inject(MediaLibrary);
    const backup = TestBed.inject(BackupService);
    const ref = await media.upload(new File(['abc'], 'a.png', { type: 'image/png' }));
    await store.update(d => d.business.logo = ref);
    const file = await backup.export();
    await store.restoreDefaults();
    await media.remove(media.items()[0].id);

    await backup.import(file);

    expect(store.draft().business.logo).toBe(ref);
    expect(media.url(ref)).toBe('blob:fake');
    expect(store.published().business.logo).not.toBe(ref);
  });

  it('never overwrites a photo the published site is using', async () => {
    const store = TestBed.inject(ContentStore);
    const media = TestBed.inject(MediaLibrary);
    const backup = TestBed.inject(BackupService);
    const ref = await media.upload(new File(['old'], 'a.png', { type: 'image/png' }));
    await store.update(d => d.business.logo = ref);
    await store.publish();
    const file = await backup.export();
    const id = ref.slice('media:'.length);
    await media.replace(id, new File(['new'], 'b.png', { type: 'image/png' }));

    await backup.import(file);

    const records = await media.records();
    expect(await records.find(record => record.id === id)!.blob.size).toBe(3);
    expect(records.find(record => record.id === id)!.name).toBe('b.png');
    expect(store.published().business.logo).toBe(ref);
    expect(store.draft().business.logo).not.toBe(ref);
    expect(records.find(record => `media:${record.id}` === store.draft().business.logo)!.name).toBe('a.png');

    await backup.import(await backup.export());
    expect((await media.records()).length).toBe(2);
  });

  it('rejects invalid files without touching the draft', async () => {
    const store = TestBed.inject(ContentStore);
    const backup = TestBed.inject(BackupService);
    await store.update(d => d.business.name = 'Mío');
    for (const bad of ['no json', '{}', '{"app":"el-taita","content":{"schemaVersion":1},"media":[{"id":"x","dataUrl":"data:text/html;base64,AA=="}]}']) {
      await expect(backup.import(bad)).rejects.toThrow('respaldo válido');
    }
    expect(store.draft().business.name).toBe('Mío');
  });
});
