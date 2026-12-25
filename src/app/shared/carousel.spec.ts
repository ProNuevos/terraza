import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Carousel } from './carousel';

@Component({
  imports: [Carousel],
  template: `
    <app-carousel [items]="items()" label="Prueba">
      <ng-template let-item><b>{{ item.id }}</b></ng-template>
    </app-carousel>
  `,
})
class Host {
  readonly items = signal([{ id: 'a' }, { id: 'b' }, { id: 'c' }]);
}

describe('Carousel', () => {
  it('renders the given template, moves around and hides controls for a single item', async () => {
    const fixture = TestBed.createComponent(Host);
    const element = fixture.nativeElement as HTMLElement;
    const active = () => element.querySelector('.carousel-slide.active b')!.textContent;
    const click = async (label: string) => {
      element.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!.click();
      await fixture.whenStable();
    };
    await fixture.whenStable();

    expect([...element.querySelectorAll('.carousel-slide b')].map(node => node.textContent)).toEqual(['a', 'b', 'c']);
    await click('Siguiente');
    expect(active()).toBe('b');
    await click('Anterior');
    await click('Anterior');
    expect(active()).toBe('c');

    fixture.componentInstance.items.set([{ id: 'z' }]);
    await fixture.whenStable();
    expect(active()).toBe('z');
    expect(element.querySelector('.carousel-controls')).toBeNull();
  });
});
