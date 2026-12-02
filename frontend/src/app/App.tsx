import { useState } from 'react'
import { AudioLines, Zap } from 'lucide-react'
import { Campus } from '../features/campus/Campus'
import { Club } from '../features/campus/Club'
import { Guide } from '../features/exploration/Guide'
import { Reminders } from '../features/exploration/Reminders'
import { Hero } from './Hero'
import { Brand, Navigation } from './Navigation'
import { DailyCard } from '../features/challenge/DailyCard'
import { ChallengeDialog } from '../features/challenge/ChallengeDialog'
import { useDailyChallenge } from '../features/challenge/useDailyChallenge'
import type { Challenge } from '../features/challenge/api'
import { ProgressCard } from '../features/progress/ProgressCard'
import { useProgress } from '../features/progress/useProgress'

export function App() {
  const { daily, refresh } = useDailyChallenge()
  const { completions, progress, persistent, record } = useProgress()
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null)

  return (
    <div className="app-shell">
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <aside className="sidebar" aria-label="Partiu+">
        <div className="side-top">
          <Brand />
          <Navigation />
        </div>
        <div className="side-bottom">
          <span className="side-status" aria-hidden="true" />{' '}
          <span>
            Partiu IF
            <br />
            <strong>Campus Maranguape</strong>
          </span>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="mobile-brand">
            <Brand />
          </div>
          <div className="station-label">
            <AudioLines size={19} strokeWidth={2.4} aria-hidden="true" /> Partiu
            IF <span /> Maranguape
          </div>
          <a
            className="total-xp"
            href="#progresso"
            aria-label={`Seu progresso, ${progress.xp} XP`}
          >
            <Zap size={17} aria-hidden="true" /> {progress.xp} XP
          </a>
        </header>
        <main id="conteudo" tabIndex={-1} className="dashboard">
          <Hero />
          <Guide />
          <div className="missions-layout">
            <DailyCard
              daily={daily}
              completed={
                daily.state === 'ready' &&
                Object.hasOwn(completions, daily.challenge.date)
              }
              onStart={setActiveChallenge}
              onRetry={refresh}
            />
            <ProgressCard progress={progress} persistent={persistent} />
          </div>
          <Campus />
          <Club />
          <Reminders />
        </main>
      </div>
      {activeChallenge && (
        <ChallengeDialog
          challenge={activeChallenge}
          completed={Object.hasOwn(completions, activeChallenge.date)}
          onComplete={record}
          onDismiss={() => setActiveChallenge(null)}
          onStale={refresh}
        />
      )}
    </div>
  )
}
