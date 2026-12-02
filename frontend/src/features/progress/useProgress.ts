import { useEffect, useState } from 'react'
import {
  completionPrefix,
  readCompletions,
  summarizeProgress,
  writeCompletion,
} from './progress'
import type { Completions } from './progress'

function readSaved(): { completions: Completions; persistent: boolean } {
  try {
    return {
      completions: readCompletions(window.localStorage),
      persistent: true,
    }
  } catch {
    return { completions: {}, persistent: false }
  }
}

export function useProgress() {
  const [saved, setSaved] = useState(readSaved)

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(completionPrefix)) {
        setSaved(readSaved())
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function record(day: string, xp: number) {
    try {
      const earned = writeCompletion(window.localStorage, day, xp)
      setSaved(readSaved())
      return earned
    } catch {
      const earned = !Object.hasOwn(saved.completions, day)
      setSaved((previous) => ({
        completions: { [day]: xp, ...previous.completions },
        persistent: false,
      }))
      return earned
    }
  }

  return { ...saved, progress: summarizeProgress(saved.completions), record }
}
