import { useState } from 'react'
import { useNotebook } from './useNotebook'
const steps = [
  [
    'Boas-vindas à estação!',
    'Eu sou o LSD. No desafio do dia, você pode testar uma resposta, pedir uma nova tentativa e ganhar XP.',
  ],
  [
    'Escolha um caminho',
    'Na praça, escolha um laboratório. Mexa no instrumento e converse com o docente para ganhar um selo.',
  ],
  [
    'Guarde suas descobertas',
    'Examine objetos nos laboratórios. Suas curiosidades ficam no caderno, e seu progresso fica neste navegador.',
  ],
]
export function Guide() {
  const [seen, save] = useNotebook('guia')
  const [step, setStep] = useState(0)
  const [reopened, reopen] = useState(false)
  function finish() {
    save('1')
    reopen(false)
    setStep(0)
  }
  if (seen && !reopened)
    return (
      <button className="guide-link" onClick={() => reopen(true)}>
        Reabrir guia do LSD
      </button>
    )
  return (
    <section className="guide-panel" aria-label="Guia opcional do LSD">
      <img src="/lsd.webp" width="60" height="60" alt="" />
      <div aria-live="polite">
        <small>
          Guia do LSD · {step + 1} de {steps.length}
        </small>
        <h2>{steps[step][0]}</h2>
        <p>{steps[step][1]}</p>
      </div>
      <div className="guide-actions">
        <button
          className="button button-dark"
          onClick={() =>
            step === steps.length - 1 ? finish() : setStep(step + 1)
          }
        >
          {step === steps.length - 1 ? 'Concluir guia' : 'Avançar'}
        </button>
        <button className="guide-link" onClick={finish}>
          Pular guia
        </button>
      </div>
    </section>
  )
}
