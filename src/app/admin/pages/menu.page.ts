import { Component, computed, inject, signal } from '@angular/core';
import { newId } from '../../core/content/content.model';
import { MediaLibrary } from '../../core/content/media.library';
import { ImageField } from '../shared/image-field';
import { RichField } from '../shared/rich-field';
import { TextField } from '../shared/text-field';
import { EditorPage } from './editor-page';

@Component({
  imports: [TextField, RichField, ImageField],
  templateUrl: './menu.page.html',
})
export class MenuPage extends EditorPage {
  protected readonly media = inject(MediaLibrary);
  private readonly selected = signal('');
  protected readonly editing = signal('');

  protected readonly categories = computed(() => this.c().menu.categories);
  protected readonly index = computed(() => Math.max(0, this.categories().findIndex(category => category.id === this.selected())));
  protected readonly category = computed(() => this.categories()[this.index()]);
  protected readonly path = computed(() => `menu.categories.${this.index()}`);

  protected select(id: string): void {
    this.selected.set(id);
    this.editing.set('');
  }

  protected addCategory(): void {
    const id = newId();
    this.add('menu.categories', { id, name: 'Nueva categoría', visible: true, items: [] });
    this.select(id);
  }

  protected async removeCategory(): Promise<void> {
    const { name, items } = this.category();
    await this.removeAt('menu.categories', this.index(), `¿Borrar la categoría "${name}" y sus ${items.length} productos?`);
  }

  protected addItem(): void {
    const id = newId();
    this.add(`${this.path()}.items`, {
      id, name: 'Nuevo producto', description: '', price: 0, tag: '', tagColor: this.c().theme.accent, image: '', visible: true,
    });
    this.editing.set(id);
  }

  protected setItem(index: number, field: string, value: unknown): void {
    this.set(`${this.path()}.items.${index}.${field}`, value);
  }

  protected toPrice(value: string): number {
    return Math.max(0, Math.round((Number(value) || 0) * 100) / 100);
  }
}
