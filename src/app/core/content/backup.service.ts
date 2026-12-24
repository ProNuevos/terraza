import { inject, Injectable } from '@angular/core';
import { newId } from './content.model';
import { ContentStore } from './content.store';
import { MediaLibrary } from './media.library';
import { MediaRecord } from './media.store';
import { normalizeContent } from './normalize';

const APP = 'el-taita';
const INVALID = 'El archivo no es un respaldo válido de este sitio.';

@Injectable({ providedIn: 'root' })
export class BackupService {
  private readonly store = inject(ContentStore);
  private readonly media = inject(MediaLibrary);

  async export(): Promise<string> {
    const records = await this.media.records();
    const media = await Promise.all(records.map(async ({ blob, ...record }) => ({ ...record, dataUrl: await toDataUrl(blob) })));
    return JSON.stringify({ app: APP, version: 1, content: this.store.draft(), media });
  }

  async import(text: string): Promise<void> {
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(INVALID);
    }
    const content = data?.app === APP ? normalizeContent(data.content) : null;
    if (!content || !Array.isArray(data.media)) {
      throw new Error(INVALID);
    }
    const records: MediaRecord[] = data.media.map(toRecord);
    const existing = new Map((await this.media.records()).map(record => [record.id, record]));
    let json = JSON.stringify(content);
    for (const record of records) {
      const current = existing.get(record.id);
      if (current && await toDataUrl(current.blob) === await toDataUrl(record.blob)) {
        continue;
      }
      if (current) {
        const id = newId();
        json = json.replaceAll(`"media:${record.id}"`, `"media:${id}"`);
        record.id = id;
      }
      await this.media.restore(record);
    }
    await this.media.init();
    await this.store.replaceDraft(JSON.parse(json));
  }
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function toRecord(entry: { id?: unknown; name?: unknown; createdAt?: unknown; dataUrl?: unknown }): MediaRecord {
  const match = typeof entry?.dataUrl === 'string' ? /^data:(image\/(?:jpeg|png|webp));base64,([\w+/=]*)$/.exec(entry.dataUrl) : null;
  if (!match || typeof entry.id !== 'string' || !/^[\w-]+$/.test(entry.id)) {
    throw new Error(INVALID);
  }
  const bytes = Uint8Array.from(atob(match[2]), char => char.charCodeAt(0));
  return {
    id: entry.id,
    name: typeof entry.name === 'string' ? entry.name : 'foto',
    createdAt: typeof entry.createdAt === 'number' ? entry.createdAt : Date.now(),
    blob: new Blob([bytes], { type: match[1] }),
  };
}
