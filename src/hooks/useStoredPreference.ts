import { useCallback, useEffect, useState } from 'react'
import { readFromIndexedDb, writeToIndexedDb } from '../utils/indexedDb'

export function useStoredPreference<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(defaultValue)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let canceled = false
    const load = async () => {
      const stored = await readFromIndexedDb<T>(key)
      if (!canceled && stored !== undefined) {
        setValue(stored)
      }
      if (!canceled) {
        setReady(true)
      }
    }
    void load()
    return () => {
      canceled = true
    }
  }, [key])

  const update = useCallback(
    (next: T) => {
      setValue(next)
      void writeToIndexedDb(key, next)
    },
    [key]
  )

  return { value, setValue: update, ready }
}
