import { Component, inject } from '@angular/core';
import { newId, SiteContent } from '../../core/content/content.model';
import { MediaLibrary } from '../../core/content/media.library';
import { FormState } from '../shared/form-state';
import { ImageField } from '../shared/image-field';
import { Modal } from '../shared/modal';
import { RichField } from '../shared/rich-field';
import { TextField } from '../shared/text-field';
import { EditorPage } from './editor-page';

type Photo = SiteContent['gallery']['images'][number];
type Space = SiteContent['gallery']['spaces'][number];

@Component({
  imports: [TextField, RichField, ImageField, Modal],
  templateUrl: './gallery.page.html',
})
export class GalleryPage extends EditorPage {
  protected readonly media = inject(MediaLibrary);
  protected readonly headerForm = new FormState<{ kicker: string; title: string }>();
  protected readonly photoForm = new FormState<Photo & { index: number }>();
  protected readonly spaceForm = new FormState<Space>();

  protected editHeader(): void {
    const { kicker, title } = this.c().gallery;
    this.headerForm.open({ kicker, title });
  }

  protected saveHeader(): void {
    const value = this.headerForm.value()!;
    this.commit(this.headerForm, () => this.store.update(draft => Object.assign(draft.gallery, value)));
  }

  protected editPhoto(index = -1): void {
    this.photoForm.open({ ...(this.c().gallery.images[index] ?? { image: '', alt: '' }), index });
  }

  protected savePhoto(): void {
    const { index, ...photo } = this.photoForm.value()!;
    if (index < 0) {
      this.add('gallery.images', photo);
      this.photoForm.close();
    } else {
      this.commit(this.photoForm, () => this.store.update(draft => draft.gallery.images[index] = photo));
    }
  }

  protected async removePhoto(index: number): Promise<void> {
    if (await this.removeAt('gallery.images', index, '¿Quitar esta foto de la galería?')) {
      this.photoForm.close();
    }
  }

  protected editSpace(space?: Space): void {
    this.spaceForm.open(space ?? { id: newId(), title: '', text: '', color: this.c().theme.accent });
  }

  protected isNewSpace(id: string): boolean {
    return !this.c().gallery.spaces.some(space => space.id === id);
  }

  protected saveSpace(): void {
    const value = this.spaceForm.value()!;
    if (this.isNewSpace(value.id)) {
      this.add('gallery.spaces', value);
      this.spaceForm.close();
    } else {
      this.commit(this.spaceForm, () => this.store.update(draft => draft.gallery.spaces = draft.gallery.spaces.map(space => space.id === value.id ? value : space)));
    }
  }

  protected async removeSpace(id: string): Promise<void> {
    const index = this.c().gallery.spaces.findIndex(space => space.id === id);
    if (await this.removeAt('gallery.spaces', index, '¿Borrar esta tarjeta?')) {
      this.spaceForm.close();
    }
  }
}
