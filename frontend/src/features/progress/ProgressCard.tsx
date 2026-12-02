import { motion } from 'motion/react'
import { Flag, LockKeyhole, Trophy } from 'lucide-react'
import type { Progress } from './progress'

export function ProgressCard({
  progress,
  persistent,
}: {
  progress: Progress
  persistent: boolean
}) {
  return (
    <section
      id="progresso"
      tabIndex={-1}
      aria-labelledby="progress-title"
      className="progress-section"
    >
      <div className="section-heading">
        <h2 id="progress-title">
          <Trophy size={22} aria-hidden="true" /> Seu progresso
        </h2>
      </div>
      <div className="progress-card">
        <div className="progress-top">
          <span className="level-icon">
            <Flag size={23} aria-hidden="true" />
          </span>
          <div>
            <h3>Nível {progress.level}</h3>
            <p>
              {progress.completed === 1
                ? '1 missão feita'
                : `${progress.completed} missões feitas`}
            </p>
          </div>
          <strong className="progress-value">
            {progress.xp} <span>XP</span>
          </strong>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label={`Progresso para o nível ${progress.level + 1}`}
          aria-valuenow={progress.levelProgress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <motion.span
            className="progress-fill"
            initial={false}
            animate={{ scaleX: progress.levelProgress / 100 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          />
        </div>
        <p className="progress-next">
          Mais {progress.remainingXp} XP para o nível {progress.level + 1}
        </p>
        <p className="progress-note">
          <LockKeyhole size={14} aria-hidden="true" />{' '}
          {persistent
            ? 'Salvo só neste navegador'
            : 'Progresso disponível só nesta sessão'}
        </p>
      </div>
    </section>
  )
}
