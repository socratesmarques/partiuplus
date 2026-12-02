export const completionPrefix = 'partiuplus:conclusao:v1:'
const dayPattern = /^\d{4}-\d{2}-\d{2}$/
const xpPerLevel = 100

export type Completions = Record<string, number>
type ProgressReader = Pick<Storage, 'length' | 'key' | 'getItem'>

function readXp(raw: string | null): number | null {
  const xp = Number(raw)
  return Number.isSafeInteger(xp) && xp > 0 && xp <= 32767 ? xp : null
}

export function readCompletions(storage: ProgressReader): Completions {
  const entries: [string, number][] = []
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index)
    if (!key?.startsWith(completionPrefix)) continue

    const day = key.slice(completionPrefix.length)
    const xp = readXp(storage.getItem(key))
    if (dayPattern.test(day) && xp !== null) {
      entries.push([day, xp])
    }
  }
  return Object.fromEntries(entries)
}

export function writeCompletion(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  day: string,
  xp: number,
) {
  const key = completionPrefix + day
  if (readXp(storage.getItem(key)) !== null) return false
  storage.setItem(key, String(xp))
  return true
}

export function summarizeProgress(completions: Completions) {
  const awards = Object.values(completions)
  const xp = awards.reduce((total, award) => total + award, 0)
  const level = 1 + Math.floor(xp / xpPerLevel)
  const nextLevelXp = level * xpPerLevel
  return {
    xp,
    level,
    remainingXp: nextLevelXp - xp,
    levelProgress: xp % xpPerLevel,
    completed: awards.length,
  }
}

export type Progress = ReturnType<typeof summarizeProgress>
