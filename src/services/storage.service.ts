import { Storage } from '@ionic/storage';

/** Persistencia local con @ionic/storage (IndexedDB en el WebView). */
const storage = new Storage({ name: 'quotemade' });
let ready: Promise<Storage> | null = null;

const db = (): Promise<Storage> => (ready ??= storage.create());

export const storageService = {
  async get<T>(key: string): Promise<T | null> {
    return (await (await db()).get(key)) ?? null;
  },
  async set<T>(key: string, value: T): Promise<void> {
    await (await db()).set(key, value);
  },
};
