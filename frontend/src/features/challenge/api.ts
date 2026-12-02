export type Challenge = {
  id: string
  date: string
  subject: string
  title: string
  summary: string
  prompt: string
  options: string[]
  minutes: number
  xp: number
}

export type Answer = {
  correct: boolean
  feedback: string
  xp: number
}

export class ChallengeRequestError extends Error {
  constructor(public readonly status: number) {
    super('Falha ao acessar o desafio')
  }
}

async function request<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch(`/api/challenges/today${path}`, options)
  if (!response.ok) throw new ChallengeRequestError(response.status)
  return response.json() as Promise<T>
}

export function getDailyChallenge(signal: AbortSignal) {
  return request<Challenge>('', { signal })
}

export function submitAnswer(
  challenge: Challenge,
  answer: number,
  signal: AbortSignal,
) {
  return request<Answer>('/answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: challenge.id, date: challenge.date, answer }),
    signal,
  })
}
