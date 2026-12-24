import { Injectable } from '@angular/core';
import { SiteContent } from './content.model';
import { normalizeContent } from './normalize';

export type Slot = 'draft' | 'published';

export abstract class ContentRepository {
  abstract load(slot: Slot): Promise<SiteContent | null>;
  abstract save(slot: Slot, content: SiteContent): Promise<void>;
  abstract remove(slot: Slot): Promise<void>;
}

@Injectable()
export class LocalContentRepository extends ContentRepository {
  async load(slot: Slot): Promise<SiteContent | null> {
    const raw = localStorage.getItem(`taita.${slot}`);
    if (raw === null) {
      return null;
    }
    const content = normalizeContent(JSON.parse(raw));
    if (!content) {
      throw new Error('invalid content');
    }
    return content;
  }

  async save(slot: Slot, content: SiteContent): Promise<void> {
    localStorage.setItem(`taita.${slot}`, JSON.stringify(content));
  }

  async remove(slot: Slot): Promise<void> {
    localStorage.removeItem(`taita.${slot}`);
  }
}
