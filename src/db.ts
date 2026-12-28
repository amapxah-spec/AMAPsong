export type Song = { id: string; name: string; artist: string; size: number; addedAt: number; favorite: boolean; blob: Blob };
const DB_NAME = 'amapsong-library';
const STORE = 'songs';
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function getSongs(): Promise<Song[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).getAll();
    req.onsuccess = () => resolve((req.result as Song[]).sort((a,b) => b.addedAt-a.addedAt));
    req.onerror = () => reject(req.error);
  });
}
export async function saveSong(song: Song) {
  const db = await openDB();
  return new Promise<void>((resolve,reject) => {
    const tx = db.transaction(STORE,'readwrite'); tx.objectStore(STORE).put(song);
    tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error);
  });
}
export async function removeSong(id: string) {
  const db = await openDB();
  return new Promise<void>((resolve,reject) => {
    const tx = db.transaction(STORE,'readwrite'); tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error);
  });
}