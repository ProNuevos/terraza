import { Injectable } from '@angular/core';

export interface MediaRecord {
  id: string;
  name: string;
  blob: Blob;
  createdAt: number;
}

export abstract class MediaStore {
  abstract list(): Promise<MediaRecord[]>;
  abstract put(record: MediaRecord): Promise<void>;
  abstract remove(id: string): Promise<void>;
}

@Injectable()
export class MemoryMediaStore extends MediaStore {
  private readonly records = new Map<string, MediaRecord>();

  async list(): Promise<MediaRecord[]> {
    return [...this.records.values()];
  }

  async put(record: MediaRecord): Promise<void> {
    this.records.set(record.id, record);
  }

  async remove(id: string): Promise<void> {
    this.records.delete(id);
  }
}

@Injectable()
export class IndexedDbMediaStore extends MediaStore {
  private database?: Promise<IDBDatabase>;

  list(): Promise<MediaRecord[]> {
    return this.run('readonly', files => files.getAll());
  }

  async put(record: MediaRecord): Promise<void> {
    await this.run('readwrite', files => files.put(record));
  }

  async remove(id: string): Promise<void> {
    await this.run('readwrite', files => files.delete(id));
  }

  private open(): Promise<IDBDatabase> {
    this.database ??= new Promise((resolve, reject) => {
      const request = indexedDB.open('taita-media', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('files', { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return this.database;
  }

  private async run<T>(mode: IDBTransactionMode, action: (files: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const database = await this.open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction('files', mode);
      const request = action(transaction.objectStore('files'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = transaction.onabort = () => reject(transaction.error);
    });
  }
}
