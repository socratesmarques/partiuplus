import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  completionPrefix,
  readCompletions,
  summarizeProgress,
  writeCompletion,
} from '../src/features/progress/progress.ts'

function makeStorage(entries: [string, string][] = []) {
  const values = new Map(entries)
  return {
    get length() {
      return values.size
    },
    key: (index: number) => [...values.keys()][index] ?? null,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  }
}

test('começa no nível 1 e conta o XP ganho rumo ao próximo nível', () => {
  assert.deepEqual(summarizeProgress({}), {
    xp: 0,
    level: 1,
    remainingXp: 100,
    levelProgress: 0,
    completed: 0,
  })
  assert.deepEqual(
    summarizeProgress({ '2026-11-25': 40, '2026-11-27': 40, '2026-12-01': 40 }),
    {
      xp: 120,
      level: 2,
      remainingXp: 80,
      levelProgress: 20,
      completed: 3,
    },
  )
})

test('rever um desafio no mesmo dia preserva o prêmio original', () => {
  const storage = makeStorage()
  assert.equal(writeCompletion(storage, '2026-11-30', 40), true)
  assert.equal(writeCompletion(storage, '2026-11-30', 60), false)
  assert.equal(writeCompletion(storage, '2026-12-01', 40), true)
  assert.equal(summarizeProgress(readCompletions(storage)).xp, 80)
})

test('ignora valores inválidos e chaves de outras funcionalidades', () => {
  const storage = makeStorage([
    ['outro:2026-11-30', '999'],
    [completionPrefix + '2026-11-27', '40'],
    [completionPrefix + '2026-11-28', ' inválido '],
    [completionPrefix + '2026-11-29', '99999'],
    [completionPrefix + '2026-11-30', '-1'],
    [completionPrefix + '2026-12-01', '0'],
  ])
  assert.deepEqual(readCompletions(storage), { '2026-11-27': 40 })
  assert.equal(writeCompletion(storage, '2026-11-30', 40), true)
})
