'use client';

import { useEffect, useState } from 'react';
import { uid } from './utils';

// ───────────────────────────────────────────────────────────
// Uploaded files (product photos, .glb models, store logo) are
// kept in IndexedDB so they survive refreshes and don't blow the
// small localStorage quota. Metadata elsewhere references them by id.
// ───────────────────────────────────────────────────────────

const DB_NAME = 'novashop-files';
const STORE = 'files';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveFile(file: Blob): Promise<string> {
  const id = uid('file');
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(file, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  return id;
}

export async function getFile(id: string): Promise<Blob | null> {
  try {
    const db = await openDB();
    const blob = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(id);
      req.onsuccess = () => resolve((req.result as Blob) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return blob;
  } catch {
    return null;
  }
}

export async function deleteFile(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    /* ignore */
  }
}

const urlCache = new Map<string, string>();

/** Resolve a stored file id to an object URL (cached for the session). */
export function useFileURL(id?: string): string | undefined {
  const [url, setUrl] = useState<string | undefined>(id ? urlCache.get(id) : undefined);

  useEffect(() => {
    let active = true;
    if (!id) {
      setUrl(undefined);
      return;
    }
    const cached = urlCache.get(id);
    if (cached) {
      setUrl(cached);
      return;
    }
    getFile(id).then((blob) => {
      if (!active || !blob) return;
      const objUrl = URL.createObjectURL(blob);
      urlCache.set(id, objUrl);
      setUrl(objUrl);
    });
    return () => {
      active = false;
    };
  }, [id]);

  return url;
}

/** Read an <input type=file> File into IndexedDB, returning its id. */
export async function uploadInputFile(file: File): Promise<string> {
  return saveFile(file);
}
