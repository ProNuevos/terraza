import { TestBed } from '@angular/core/testing';
import { ContentRepository, LocalContentRepository } from './content.repository';
import { ContentStore } from './content.store';
import { normalizeContent } from './normalize';
import { DEFAULT_CONTENT } from './default-content';

function createStore(): ContentStore {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [{ provide: ContentRepository, useClass: LocalContentRepository }] });
  return TestBed.inject(ContentStore);
}

describe('ContentStore', () => {
  beforeEach(() => localStorage.clear());

  it('loads content saved before specialties existed without marking any dish', () => {
    const old = structuredClone(DEFAULT_CONTENT) as unknown as { menu: Record<string, unknown> & { categories: { items: Record<string, unknown>[] }[] } };
    delete old.menu['specialTitle'];
    delete old.menu['specialOrder'];
    old.menu.categories.forEach(category => category.items.forEach(item => delete item['special']));
    const menu = normalizeContent(old)!.menu;
    expect(menu.categories.flatMap(category => category.items).some(item => item.special)).toBe(false);
    expect(menu.specialTitle).toBe('Especialidad de la casa');
    expect(menu.specialOrder).toEqual([]);
    expect(normalizeContent({ ...DEFAULT_CONTENT, menu: { ...DEFAULT_CONTENT.menu, specialOrder: ['b', 3, 'a'] } })!.menu.specialOrder).toEqual(['b', 'a']);
  });

  it('starts with the defaults and no pending changes', async () => {
    const store = createStore();
    await store.init();
    expect(store.draft().business.name).toBe('El Taita');
    expect(store.hasChanges()).toBe(false);
  });

  it('keeps edits in the draft until they are published', async () => {
    const store = createStore();
    await store.init();
    await store.update(d => d.business.name = 'Nuevo');
    expect(store.hasChanges()).toBe(true);
    expect(store.published().business.name).toBe('El Taita');

    const reopened = createStore();
    await reopened.init();
    expect(reopened.draft().business.name).toBe('Nuevo');
    await reopened.publish();
    expect(reopened.published().business.name).toBe('Nuevo');
    expect(reopened.hasChanges()).toBe(false);
  });

  it('discards the draft', async () => {
    const store = createStore();
    await store.init();
    await store.update(d => d.business.name = 'Nuevo');
    await store.discard();
    expect(store.draft().business.name).toBe('El Taita');
    expect(localStorage.getItem('taita.draft')).toBeNull();
  });

  it('reports corrupt data without deleting it', async () => {
    localStorage.setItem('taita.published', '{broken');
    const store = createStore();
    await store.init();
    expect(store.draft().business.name).toBe('El Taita');
    expect(store.error()).toBeTruthy();
    expect(localStorage.getItem('taita.published')).toBe('{broken');
  });

  it('keeps the change in memory when storage is full', async () => {
    const store = createStore();
    await store.init();
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    await store.update(d => d.business.name = 'Nuevo');
    spy.mockRestore();
    expect(store.draft().business.name).toBe('Nuevo');
    expect(store.error()).toContain('espacio');
  });
});

describe('normalizeContent', () => {
  it('rejects values that are not site content', () => {
    for (const value of [null, 3, 'x', [], {}, { schemaVersion: 2 }]) {
      expect(normalizeContent(value)).toBeNull();
    }
  });

  it('completes missing fields, keeps empty lists and sanitizes rich text', () => {
    const raw = structuredClone(DEFAULT_CONTENT) as any;
    delete raw.business.phone;
    raw.menu.categories = [];
    raw.hero.title = '<p>ok<script>x()</script></p>';
    raw.theme.accent = 'red; background: url(x)';
    raw.business.logo = 'https://example.com/pixel.png';
    const content = normalizeContent(raw)!;
    expect(content.business.logo).toBe('');
    expect(content.hero.background).toBe('/images/taita.jpeg');
    expect(content.business.phone).toBe(DEFAULT_CONTENT.business.phone);
    expect(content.menu.categories).toEqual([]);
    expect(content.hero.title).toBe('<p>ok</p>');
    expect(content.theme.accent).toBe(DEFAULT_CONTENT.theme.accent);
  });
});
