import { useEffect, useState } from 'react'
import { getDailyChallenge } from './api'
import type { Challenge } from './api'

type DailyChallenge =
  { state: 'loading' | 'error' } | { state: 'ready'; challenge: Challenge }

export function useDailyChallenge() {
  const [daily, setDaily] = useState<DailyChallenge>({ state: 'loading' })
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let pending: AbortController | undefined

    async function load() {
      pending?.abort()
      const controller = new AbortController()
      pending = controller
      try {
        const challenge = await getDailyChallenge(controller.signal)
        if (!controller.signal.aborted) setDaily({ state: 'ready', challenge })
      } catch {
        if (!controller.signal.aborted) setDaily({ state: 'error' })
      }
    }

    function onVisible() {
      if (document.visibilityState === 'visible') void load()
    }

    void load()
    const timer = window.setInterval(onVisible, 60_000)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', load)
    window.addEventListener('offline', load)

    return () => {
      pending?.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', load)
      window.removeEventListener('offline', load)
    }
  }, [revision])

  function refresh() {
    setDaily({ state: 'loading' })
    setRevision((old) => old + 1)
  }

  return { daily, refresh }
}
