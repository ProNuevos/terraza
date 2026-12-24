import { computed, inject, Injectable, signal } from '@angular/core';
import { SiteContent } from './content.model';
import { ContentRepository, Slot } from './content.repository';
import { DEFAULT_CONTENT } from './default-content';

@Injectable({ providedIn: 'root' })
export class ContentStore {
  private readonly repository = inject(ContentRepository);
  private readonly draftState = signal(structuredClone(DEFAULT_CONTENT));
  private readonly publishedState = signal(structuredClone(DEFAULT_CONTENT));

  readonly draft = this.draftState.asReadonly();
  readonly published = this.publishedState.asReadonly();
  readonly hasChanges = computed(() => JSON.stringify(this.draft()) !== JSON.stringify(this.published()));
  readonly error = signal('');
  private lastWrite = Promise.resolve(true);

  settled(): Promise<boolean> {
    return this.lastWrite;
  }

  async init(): Promise<void> {
    const published = await this.read('published') ?? structuredClone(DEFAULT_CONTENT);
    this.publishedState.set(published);
    this.draftState.set(await this.read('draft') ?? structuredClone(published));
  }

  async update(mutate: (draft: SiteContent) => unknown): Promise<void> {
    const next = structuredClone(this.draft());
    mutate(next);
    await this.replaceDraft(next);
  }

  async replaceDraft(content: SiteContent): Promise<void> {
    this.draftState.set(content);
    await this.write(() => this.repository.save('draft', content));
  }

  async publish(): Promise<boolean> {
    const content = structuredClone(this.draft());
    const saved = await this.write(() => this.repository.save('published', content));
    if (saved) {
      this.publishedState.set(content);
      await this.write(() => this.repository.remove('draft'));
    }
    return saved;
  }

  async discard(): Promise<void> {
    this.draftState.set(structuredClone(this.published()));
    await this.write(() => this.repository.remove('draft'));
  }

  restoreDefaults(): Promise<void> {
    return this.replaceDraft(structuredClone(DEFAULT_CONTENT));
  }

  private async read(slot: Slot): Promise<SiteContent | null> {
    try {
      return await this.repository.load(slot);
    } catch {
      this.error.set('No se pudieron leer los datos guardados. Se muestran los valores iniciales y lo guardado no se ha borrado.');
      return null;
    }
  }

  private write(action: () => Promise<void>): Promise<boolean> {
    return this.lastWrite = this.attempt(action);
  }

  private async attempt(action: () => Promise<void>): Promise<boolean> {
    try {
      await action();
      this.error.set('');
      return true;
    } catch {
      this.error.set('No se pudo guardar: el navegador no tiene espacio o bloquea el almacenamiento.');
      return false;
    }
  }
}
