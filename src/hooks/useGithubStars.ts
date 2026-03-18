import { useEffect, useState } from 'react'
import { GITHUB_API_STARS_URL } from '../config/site'
import { readFromIndexedDb, writeToIndexedDb } from '../utils/indexedDb'

const STAR_CACHE_KEY = 'github-stars-cache-v1'
const STAR_CACHE_TTL = 60 * 60 * 1000

interface StarCacheRecord {
  count: number
  fetchedAt: number
}

function isFresh(record: StarCacheRecord): boolean {
  return Date.now() - record.fetchedAt < STAR_CACHE_TTL
}

export function useGithubStars() {
  const [stars, setStars] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let canceled = false

    const load = async () => {
      const cached = await readFromIndexedDb<StarCacheRecord>(STAR_CACHE_KEY)

      if (!canceled && cached) {
        setStars(cached.count)
      }

      if (cached && isFresh(cached)) {
        if (!canceled) {
          setLoading(false)
        }
        return
      }

      try {
        const response = await fetch(GITHUB_API_STARS_URL, {
          headers: {
            Accept: 'application/vnd.github+json',
          },
        })
        if (!response.ok) {
          throw new Error(`GitHub API failed: ${response.status}`)
        }
        const data = (await response.json()) as { stargazers_count?: number }
        const count = typeof data.stargazers_count === 'number' ? data.stargazers_count : 0

        if (!canceled) {
          setStars(count)
        }

        const nextCache: StarCacheRecord = {
          count,
          fetchedAt: Date.now(),
        }
        await writeToIndexedDb(STAR_CACHE_KEY, nextCache)
      } catch {
        if (!canceled) {
          if (!cached) {
            setStars(0)
          }
        }
      } finally {
        if (!canceled) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      canceled = true
    }
  }, [])

  return { stars, loading }
}
