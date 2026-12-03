/**
 * Web only: book photos live in the browser's IndexedDB (on the device, never uploaded),
 * keyed by the same relative paths the native app uses for files.
 */
const DB_NAME = 'my-bookshelf-images';
const STORE = 'images';

let dbPromise: Promise<IDBDatabase> | null = null;
const urlCache = new Map<string, string>();

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('IndexedDB unavailable'));
    });
  }
  return dbPromise;
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB error'));
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB aborted'));
  });
}

function forget(path: string): void {
  const url = urlCache.get(path);
  if (url) URL.revokeObjectURL(url);
  urlCache.delete(path);
}

export async function putImage(path: string, blob: Blob): Promise<void> {
  await run('readwrite', (store) => store.put(blob, path));
  forget(path);
}

export async function getImage(path: string): Promise<Blob | null> {
  const value: unknown = await run('readonly', (store) => store.get(path));
  return value instanceof Blob ? value : null;
}

export async function deleteImage(path: string): Promise<void> {
  await run('readwrite', (store) => store.delete(path));
  forget(path);
}

export async function listPaths(): Promise<string[]> {
  const keys = await run('readonly', (store) => store.getAllKeys());
  return keys.map(String);
}

export async function deletePrefix(prefix: string): Promise<void> {
  for (const path of await listPaths()) if (path.startsWith(prefix)) await deleteImage(path);
}

/** Last known object URL for a path, if it has been loaded before. */
export function cachedImageUrl(path: string): string | null {
  return urlCache.get(path) ?? null;
}

/** An object URL for a stored photo, created once and reused. */
export async function imageUrl(path: string): Promise<string | null> {
  const cached = urlCache.get(path);
  if (cached) return cached;
  const blob = await getImage(path);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  urlCache.set(path, url);
  return url;
}

export async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < buffer.length; i += chunk) binary += String.fromCharCode(...buffer.subarray(i, i + chunk));
  return btoa(binary);
}

export function base64ToBlob(base64: string, type = 'image/jpeg'): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type });
}
