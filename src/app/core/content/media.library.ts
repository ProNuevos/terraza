import { inject, Injectable, signal } from '@angular/core';
import { ImageRef, newId, SiteContent } from './content.model';
import { ContentStore } from './content.store';
import { MediaRecord, MediaStore } from './media.store';

const MAX_SIDE = 1600;
const MAX_BYTES = 15 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

@Injectable({ providedIn: 'root' })
export class ImageProcessor {
  async process(file: Blob): Promise<Blob> {
    const bitmap = await createImageBitmap(file).catch(() => {
      throw new Error('El archivo no es una imagen válida o está dañado.');
    });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return new Promise((resolve, reject) => canvas.toBlob(
      blob => blob ? resolve(blob) : reject(new Error('No se pudo procesar la imagen.')),
      'image/webp',
      0.85,
    ));
  }
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  createdAt: number;
}

export function imageRefs(content: SiteContent): ImageRef[] {
  return [
    content.business.logo,
    content.hero.background,
    content.hero.featured.image,
    ...[...content.hero.cards, ...content.about.images, ...content.gallery.images].map(photo => photo.image),
    ...content.menu.categories.flatMap(category => category.items.map(item => item.image)),
  ];
}

@Injectable({ providedIn: 'root' })
export class MediaLibrary {
  private readonly media = inject(MediaStore);
  private readonly processor = inject(ImageProcessor);
  private readonly content = inject(ContentStore);
  private readonly state = signal<MediaItem[]>([]);

  readonly items = this.state.asReadonly();
  readonly error = signal('');

  async init(): Promise<void> {
    try {
      const records = await this.media.list();
      const current = new Map(this.state().map(item => [`${item.id}@${item.createdAt}`, item]));
      const next = records.sort((a, b) => b.createdAt - a.createdAt)
        .map(record => current.get(`${record.id}@${record.createdAt}`) ?? this.toItem(record));
      this.state().filter(item => !next.includes(item)).forEach(item => URL.revokeObjectURL(item.url));
      this.state.set(next);
    } catch {
      this.error.set('No se pudieron abrir las fotos guardadas en este navegador.');
    }
  }

  url(ref: ImageRef): string {
    if (!ref.startsWith('media:')) {
      return ref;
    }
    return this.items().find(item => `media:${item.id}` === ref)?.url ?? '';
  }

  async upload(file: File): Promise<ImageRef> {
    const record = await this.save(newId(), file);
    this.state.update(items => [this.toItem(record), ...items]);
    return `media:${record.id}`;
  }

  async replace(id: string, file: File): Promise<void> {
    const record = await this.save(id, file);
    this.state.update(items => items.map(item => {
      if (item.id !== id) {
        return item;
      }
      URL.revokeObjectURL(item.url);
      return this.toItem(record);
    }));
    localStorage.setItem('taita.media', String(record.createdAt));
  }

  isUsed(id: string): boolean {
    const ref = `media:${id}`;
    return [this.content.draft(), this.content.published()].some(content => imageRefs(content).includes(ref));
  }

  async remove(id: string): Promise<void> {
    if (this.isUsed(id)) {
      throw new Error('La foto está en uso. Cámbiala en la web y publica antes de borrarla.');
    }
    await this.media.remove(id);
    this.state.update(items => items.filter(item => {
      if (item.id === id) {
        URL.revokeObjectURL(item.url);
      }
      return item.id !== id;
    }));
  }

  async restore(record: MediaRecord): Promise<void> {
    await this.media.put(record);
  }

  records(): Promise<MediaRecord[]> {
    return this.media.list();
  }

  private async save(id: string, file: File): Promise<MediaRecord> {
    if (!TYPES.includes(file.type) || file.size > MAX_BYTES) {
      throw new Error('Sube una imagen JPG, PNG o WebP de hasta 15 MB.');
    }
    const record = { id, name: file.name, blob: await this.processor.process(file), createdAt: Date.now() };
    await this.media.put(record);
    return record;
  }

  private toItem(record: MediaRecord): MediaItem {
    return { id: record.id, name: record.name, url: URL.createObjectURL(record.blob), createdAt: record.createdAt };
  }
}
