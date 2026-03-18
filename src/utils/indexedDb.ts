const DB_NAME = 'leetcode-2-add-two-numbers-db'
const DB_VERSION = 1
const STORE_NAME = 'kv'

interface KeyValueRecord {
  key: string
  value: unknown
  updatedAt: number
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      reject(new Error('IndexedDB is not supported'))
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'))
  })
}

export async function readFromIndexedDb<T>(key: string): Promise<T | undefined> {
  try {
    const db = await openDatabase()
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const request = store.get(key)

      request.onsuccess = () => {
        const record = request.result as KeyValueRecord | undefined
        resolve(record?.value as T | undefined)
      }
      request.onerror = () => reject(request.error ?? new Error('Failed to read IndexedDB'))
      tx.oncomplete = () => db.close()
      tx.onerror = () => {
        db.close()
      }
    })
  } catch {
    return undefined
  }
}

export async function writeToIndexedDb<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDatabase()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      const record: KeyValueRecord = {
        key,
        value,
        updatedAt: Date.now(),
      }

      const request = store.put(record)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error ?? new Error('Failed to write IndexedDB'))
      tx.oncomplete = () => db.close()
      tx.onerror = () => {
        db.close()
      }
    })
  } catch {
    // ignore IndexedDB failures to keep UI usable
  }
}
