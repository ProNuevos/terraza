import { TestBed } from '@angular/core/testing';
import { BUILTIN_IMAGES } from '../../core/content/content.model';
import { DISH_ALBUM } from '../../core/content/dish-album';
import { Album } from './album';

describe('Album', () => {
  it('filters by group and by name ignoring accents, and picks a photo', async () => {
    const fixture = TestBed.createComponent(Album);
    const element = fixture.nativeElement as HTMLElement;
    const names = () => [...element.querySelectorAll('figcaption')].map(node => node.textContent!.trim());
    let picked = '';
    fixture.componentInstance.pick.subscribe(ref => picked = ref);
    await fixture.whenStable();
    expect(names().length).toBe(DISH_ALBUM.length);

    [...element.querySelectorAll<HTMLButtonElement>('.ad-tabs button')].find(b => b.textContent!.trim() === 'Postres')!.click();
    await fixture.whenStable();
    expect(names()).toContain('Flan');
    expect(names()).not.toContain('Pizza');

    const search = element.querySelector('input')!;
    search.value = 'lasana';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(names()).toEqual(['Lasaña']);
    element.querySelector<HTMLButtonElement>('figure button')!.click();
    expect(picked).toBe('/images/plato-lasana.webp');
  });

  it('only offers refs that saved content accepts', () => {
    expect(BUILTIN_IMAGES.every(ref => /^\/images\/[\w.-]+$/.test(ref))).toBe(true);
    expect(new Set(BUILTIN_IMAGES).size).toBe(BUILTIN_IMAGES.length);
  });
});
