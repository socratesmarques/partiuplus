import { useState } from 'react'
import {
  BookOpen,
  Users,
  Home,
  Palette,
  Bot,
  Cat,
  Rocket,
  Lamp,
  Sprout,
  Orbit,
} from 'lucide-react'
import { useNotebook } from '../exploration/useNotebook'

const books = [
  [
    'Caderno de movimento',
    'Um carrinho a 2 m/s percorre 2 metros a cada segundo, se mantiver a velocidade. Para encontrar a distância, multiplique velocidade por tempo. Em 5 segundos são 10 metros.',
    'Experimente no laboratório de Física e compare 3 segundos com 6.',
  ],
  [
    'Caderno de soluções',
    'Concentração em g/L expressa quantos gramas de soluto existem por litro de solução. Uma solução de 2 litros com 10 gramas de sal tem concentração de 5 g/L.',
    'Compare duas soluções com o mesmo volume e diferentes quantidades de soluto.',
  ],
  [
    'Caderno de algoritmos',
    'Uma escolha entre dois estados pode ser registrada em um bit. Com dois bits há quatro padrões possíveis. Acrescentar outro bit duplica o total.',
    'Liste no papel os padrões de três luzes e confira o total no laboratório de Computação.',
  ],
]
const decorations = [
  { name: 'Planta da estufa', icon: Sprout },
  { name: 'Luminária de leitura', icon: Lamp },
  { name: 'Móbile de planetas', icon: Orbit },
]
function Studio() {
  const [avatar, setAvatar] = useNotebook('avatar')
  const [physics] = useNotebook('selo-fisica'),
    [chemistry] = useNotebook('selo-quimica'),
    [computing] = useNotebook('selo-computacao')
  const [plant, buyPlant] = useNotebook('item-0'),
    [lamp, buyLamp] = useNotebook('item-1'),
    [mobile, buyMobile] = useNotebook('item-2')
  const owned = [plant, lamp, mobile]
  const purchases = [buyPlant, buyLamp, buyMobile]
  const stamps = [physics, chemistry, computing]
  const subjects = ['Física', 'Química', 'Computação']
  const balance = stamps.filter(Boolean).length - owned.filter(Boolean).length
  const [display, decorate] = useNotebook('decoracao')
  const item = decorations.find((d, i) => d.name === display && owned[i])
  const Avatar = avatar === 'Gato' ? Cat : avatar === 'Foguete' ? Rocket : Bot
  return (
    <details className="notebook">
      <summary>
        <Home size={18} /> Meu refúgio
      </summary>
      <div className="refuge">
        <Avatar size={48} />
        {item && <item.icon size={36} />}
        <strong>
          {avatar || 'Robô'}
          {item ? ' · ' + item.name : ''}
        </strong>
      </div>
      <h3>
        <Palette size={16} /> Escolher avatar
      </h3>
      <div className="guide-actions">
        {['Robô', 'Gato', 'Foguete'].map((name) => (
          <button
            className="choice"
            aria-pressed={name === (avatar || 'Robô')}
            key={name}
            onClick={() => setAvatar(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <h3>Loja do refúgio</h3>
      <p>
        Cada selo libera uma ficha do laboratório para trocar pela decoração
        correspondente. Saldo: {balance}.
      </p>
      <div className="guide-actions">
        {decorations.map((d, i) => (
          <button
            key={d.name}
            className="choice"
            disabled={owned[i] ? display === d.name : !stamps[i]}
            onClick={() => {
              if (!owned[i]) purchases[i]('1')
              decorate(d.name)
            }}
          >
            {owned[i]
              ? display === d.name
                ? 'Em exibição'
                : 'Exibir'
              : 'Ficha de ' + subjects[i]}{' '}
            · {d.name}
          </button>
        ))}
      </div>
    </details>
  )
}
function Team() {
  const [stage, setStage] = useState(0)
  const [medal, award] = useNotebook('dupla')
  const [hint, setHint] = useState('')
  const puzzles = [
    {
      prompt:
        'Pessoa 1: o LSD dá três passos de dois metros. Qual distância ele percorre?',
      options: ['5 m', '6 m'],
      correct: 1,
      hint: 'Some 2 + 2 + 2.',
    },
    {
      prompt:
        'Pessoa 2: agora ele repete o percurso completo duas vezes. Qual distância ele percorre no total?',
      options: ['12 m', '8 m'],
      correct: 0,
      hint: 'Some as distâncias dos dois percursos.',
    },
  ]
  const puzzle = puzzles[stage]
  return (
    <details className="notebook">
      <summary>
        <Users size={18} /> Missão em dupla
      </summary>
      <p>
        Joguem no mesmo dispositivo. Cada pessoa resolve uma parte da rota do
        LSD.
      </p>
      {puzzle ? (
        <>
          <strong>{puzzle.prompt}</strong>
          <div className="guide-actions">
            {puzzle.options.map((o, i) => (
              <button
                className="choice"
                key={o}
                onClick={() => {
                  if (i !== puzzle.correct) {
                    setHint(puzzle.hint)
                    return
                  }
                  setHint('')
                  setStage(stage + 1)
                  if (stage === 1) award('1')
                }}
              >
                {o}
              </button>
            ))}
          </div>
        </>
      ) : (
        <button className="button button-dark" onClick={() => setStage(0)}>
          Jogar outra vez
        </button>
      )}
      <p role="status">
        {hint || (medal ? 'Medalha de cooperação conquistada.' : '')}
      </p>
    </details>
  )
}
export function Club() {
  return (
    <>
      <details className="notebook">
        <summary>
          <BookOpen size={18} /> Biblioteca do campus
        </summary>
        {books.map(([title, body, activity]) => (
          <details className="book" key={title}>
            <summary>{title}</summary>
            <p>{body}</p>
            <p>{activity}</p>
          </details>
        ))}
      </details>
      <Studio />
      <Team />
    </>
  )
}
