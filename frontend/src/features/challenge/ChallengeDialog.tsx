import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Check, CircleHelp, X, Zap } from 'lucide-react'
import { motion } from 'motion/react'
import { ChallengeRequestError, submitAnswer } from './api'
import type { Answer, Challenge } from './api'

type Props = {
  challenge: Challenge
  completed: boolean
  onComplete: (date: string, xp: number) => boolean
  onDismiss: () => void
  onStale: () => void
}

export function ChallengeDialog({
  challenge,
  completed,
  onComplete,
  onDismiss,
  onStale,
}: Props) {
  const modal = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const nextAction = useRef<HTMLButtonElement>(null)
  const request = useRef<AbortController | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [result, setResult] = useState<Answer | null>(null)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [stale, setStale] = useState(false)
  const [earned, setEarned] = useState(false)

  useEffect(() => {
    const dialog = modal.current
    dialog?.showModal()
    heading.current?.focus()
    return () => {
      request.current?.abort()
      request.current = null
    }
  }, [])

  const finished = result?.correct || stale
  useEffect(() => {
    if (finished) nextAction.current?.focus()
  }, [finished])

  async function answer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selected === null || request.current || result?.correct || stale) return

    const controller = new AbortController()
    request.current = controller
    setSubmitting(true)
    setMessage('')
    try {
      const response = await submitAnswer(
        challenge,
        selected,
        controller.signal,
      )
      if (controller.signal.aborted) return
      setResult(response)
      if (response.correct && !completed) {
        setEarned(onComplete(challenge.date, response.xp))
      }
    } catch (error) {
      if (controller.signal.aborted) return
      if (error instanceof ChallengeRequestError && error.status === 409) {
        setStale(true)
        setMessage('O dia mudou. Abra o novo desafio para continuar.')
      } else {
        setMessage('A resposta não pôde ser conferida. Tente novamente.')
      }
    } finally {
      if (!controller.signal.aborted) {
        request.current = null
        setSubmitting(false)
      }
    }
  }

  function close() {
    request.current?.abort()
    modal.current?.close()
  }

  return (
    <dialog
      ref={modal}
      className="challenge-dialog"
      onClose={onDismiss}
      onCancel={() => request.current?.abort()}
      aria-labelledby="challenge-heading"
    >
      <motion.div
        className="dialog-content"
        initial={{ y: 8 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.2 }}
      >
        <button
          type="button"
          className="close-button"
          aria-label="Fechar desafio"
          onClick={close}
        >
          <X size={22} aria-hidden="true" />
        </button>
        <span className="topic-tag">{challenge.subject}</span>
        <h2 id="challenge-heading" tabIndex={-1} ref={heading}>
          {challenge.title}
        </h2>
        <form onSubmit={answer}>
          <fieldset
            className="challenge-options"
            disabled={submitting || result?.correct || stale}
          >
            <legend>{challenge.prompt}</legend>
            {challenge.options.map((option, index) => (
              <label key={option} className="choice">
                <input
                  type="radio"
                  name="answer"
                  checked={selected === index}
                  required
                  onChange={() => {
                    setSelected(index)
                    setResult(null)
                    setMessage('')
                  }}
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          <div role="status">
            {result && (
              <div
                className={`answer-feedback ${result.correct ? 'answer-success' : 'answer-hint'}`}
              >
                {result.correct ? (
                  <Check size={20} aria-hidden="true" />
                ) : (
                  <CircleHelp size={20} aria-hidden="true" />
                )}
                <div>
                  <strong>
                    {result.correct
                      ? earned
                        ? `Boa! +${result.xp} XP`
                        : 'Acertou!'
                      : 'Tá quase!'}
                  </strong>
                  <p>{result.feedback}</p>
                </div>
              </div>
            )}
            {message && <p className="answer-message">{message}</p>}
          </div>
          <div className="dialog-actions">
            {stale ? (
              <button
                ref={nextAction}
                type="button"
                className="button button-dark"
                onClick={() => {
                  close()
                  onStale()
                }}
              >
                Ver novo desafio
              </button>
            ) : result?.correct ? (
              <button
                ref={nextAction}
                type="button"
                className="button button-dark"
                onClick={close}
              >
                Voltar à estação <Check size={18} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                className="button button-dark"
                disabled={selected === null || submitting}
              >
                {submitting ? 'Conferindo…' : 'Conferir resposta'}{' '}
                <Zap size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        </form>
      </motion.div>
    </dialog>
  )
}
