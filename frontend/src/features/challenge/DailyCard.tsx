import { ArrowRight, Check, Clock3, Compass, RotateCw, Zap } from 'lucide-react'
import type { Challenge } from './api'
import type { useDailyChallenge } from './useDailyChallenge'

type Props = {
  daily: ReturnType<typeof useDailyChallenge>['daily']
  completed: boolean
  onStart: (challenge: Challenge) => void
  onRetry: () => void
}

export function DailyCard({ daily, completed, onStart, onRetry }: Props) {
  return (
    <section id="desafios" tabIndex={-1} aria-labelledby="daily-title">
      <div className="section-heading">
        <h2 id="daily-title">
          <Compass size={22} aria-hidden="true" /> Desafio do dia
        </h2>
      </div>
      {daily.state === 'ready' ? (
        <article className="daily-card">
          <div className="daily-meta">
            <span className="topic-tag">{daily.challenge.subject}</span>
            <span>
              <Clock3 size={15} aria-hidden="true" /> {daily.challenge.minutes}{' '}
              min
            </span>
          </div>
          <h3>{daily.challenge.title}</h3>
          <p>{daily.challenge.summary}</p>
          <div className="daily-actions">
            <button
              className="button button-dark"
              type="button"
              onClick={() => onStart(daily.challenge)}
            >
              {completed ? 'Rever desafio' : 'Jogar desafio'}
              {completed ? (
                <RotateCw size={17} aria-hidden="true" />
              ) : (
                <ArrowRight size={18} aria-hidden="true" />
              )}
            </button>
            <span className="xp-tag">
              {completed ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Zap size={16} aria-hidden="true" />
              )}
              {completed ? 'Concluído' : `+${daily.challenge.xp} XP`}
            </span>
          </div>
        </article>
      ) : (
        <div className="daily-card daily-status">
          <p role="status">
            {daily.state === 'loading'
              ? 'Buscando o desafio de hoje…'
              : 'O desafio precisa de conexão. Confira sua internet ou tente novamente.'}
          </p>
          {daily.state === 'error' && (
            <button
              className="button button-dark"
              onClick={onRetry}
              type="button"
            >
              Tentar novamente <RotateCw size={17} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </section>
  )
}
