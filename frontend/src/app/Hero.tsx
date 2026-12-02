import { ArrowUpRight, Sparkle } from 'lucide-react'

export function Hero() {
  return (
    <section
      className="hero"
      aria-labelledby="hero-title"
      id="inicio"
      tabIndex={-1}
    >
      <div className="hero-copy">
        <span className="hero-kicker">
          <Sparkle size={16} aria-hidden="true" /> Estação de missões
        </span>
        <h1 id="hero-title">Bora explorar?</h1>
        <p>
          Uma missão de cada vez. Descubra como a ciência aparece no seu dia a
          dia com o LSD.
        </p>
        <a href="#desafios" className="button button-lime">
          Ver missão de hoje <ArrowUpRight size={19} aria-hidden="true" />
        </a>
      </div>
      <div className="hero-art">
        <div className="orbit orbit-outer" aria-hidden="true" />
        <div className="orbit orbit-inner" aria-hidden="true" />
        <div className="orbit-dot" aria-hidden="true" />
        <img
          src="/lsd.webp"
          width="668"
          height="668"
          alt="LSD, um robô verde que acena."
          fetchPriority="high"
        />
        <span className="mascot-tag">
          <span aria-hidden="true" /> LSD
        </span>
      </div>
    </section>
  )
}
