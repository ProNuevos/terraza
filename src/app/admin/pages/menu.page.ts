import { Component, computed, inject, signal } from '@angular/core';
import { MenuItem, newId } from '../../core/content/content.model';
import { MediaLibrary } from '../../core/content/media.library';
import { specialties } from '../../core/content/specialties';
import { FormState } from '../shared/form-state';
import { Icon } from '../shared/icon';
import { move } from '../shared/list.utils';
import { ImageField } from '../shared/image-field';
import { Modal } from '../shared/modal';
import { RichField } from '../shared/rich-field';
import { TextField } from '../shared/text-field';
import { EditorPage } from './editor-page';

@Component({
  imports: [TextField, RichField, ImageField, Icon, Modal],
  templateUrl: './menu.page.html',
})
export class MenuPage extends EditorPage {
  protected readonly media = inject(MediaLibrary);
  private readonly selected = signal('');
  protected readonly headerForm = new FormState<{ kicker: string; title: string; specialTitle: string }>();
  protected readonly categoryForm = new FormState<{ id: string; name: string; visible: boolean }>();
  protected readonly itemForm = new FormState<MenuItem>();

  protected readonly specials = computed(() => specialties(this.c().menu));
  protected readonly categories = computed(() => this.c().menu.categories);
  protected readonly index = computed(() => Math.max(0, this.categories().findIndex(category => category.id === this.selected())));
  protected readonly category = computed(() => this.categories()[this.index()]);
  protected readonly path = computed(() => `menu.categories.${this.index()}`);
  protected readonly itemIsNew = computed(() => !this.category()?.items.some(item => item.id === this.itemForm.value()?.id));

  protected select(id: string): void {
    this.selected.set(id);
  }

  protected editHeader(): void {
    const { kicker, title, specialTitle } = this.c().menu;
    this.headerForm.open({ kicker, title, specialTitle });
  }

  protected saveHeader(): void {
    const value = this.headerForm.value()!;
    this.commit(this.headerForm, () => this.store.update(draft => Object.assign(draft.menu, value)));
  }

  protected editCategory(current?: { id: string; name: string; visible: boolean }): void {
    this.categoryForm.open(current ? { id: current.id, name: current.name, visible: current.visible } : { id: '', name: '', visible: true });
  }

  protected saveCategory(): void {
    const { id, name, visible } = this.categoryForm.value()!;
    if (id) {
      this.commit(this.categoryForm, () => this.store.update(draft => Object.assign(draft.menu.categories.find(entry => entry.id === id)!, { name, visible })));
    } else {
      const created = newId();
      this.add('menu.categories', { id: created, name, visible, items: [] });
      this.selected.set(created);
      this.categoryForm.close();
    }
  }

  protected async removeCategory(): Promise<void> {
    const { name, items } = this.category();
    await this.removeAt('menu.categories', this.index(), `¿Borrar la categoría "${name}" y sus ${items.length} productos?`);
  }

  protected editItem(item?: MenuItem): void {
    this.itemForm.open(item ?? {
      id: newId(), name: '', description: '', price: 0, tag: '', tagColor: this.c().theme.accent, image: '', visible: true, special: false,
    });
  }

  protected saveItem(): void {
    const value = this.itemForm.value()!;
    if (this.itemIsNew()) {
      this.add(`${this.path()}.items`, value);
      this.itemForm.close();
    } else {
      const index = this.category().items.findIndex(item => item.id === value.id);
      this.commit(this.itemForm, () => this.store.update(draft => draft.menu.categories[this.index()].items[index] = value));
    }
  }

  protected async removeItem(id: string): Promise<void> {
    const index = this.category().items.findIndex(item => item.id === id);
    if (await this.removeAt(`${this.path()}.items`, index, '¿Borrar este producto?')) {
      this.itemForm.close();
    }
  }

  protected toggleSpecial(id: string): void {
    const marked = this.specials().some(({ item }) => item.id === id);
    void this.store.update(draft => {
      const item = draft.menu.categories.flatMap(category => category.items).find(entry => entry.id === id)!;
      item.special = !marked;
      const order = specialties(draft.menu).map(entry => entry.item.id).filter(entry => entry !== id);
      draft.menu.specialOrder = marked ? order : [...order, id];
    });
    void this.dialog.saved(marked ? 'Quitado de especialidades' : 'Agregado a especialidades');
  }

  protected shiftSpecial(index: number, delta: number): void {
    const order = this.specials().map(({ item }) => item.id);
    move(order, index, delta);
    this.set('menu.specialOrder', order);
  }

  protected toPrice(value: string): number {
    return Math.max(0, Math.round((Number(value) || 0) * 100) / 100);
  }
}
