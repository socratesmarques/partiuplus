import { useEffect, useRef, useState } from 'react'
import {
  Atom,
  FlaskConical,
  CircuitBoard,
  Map,
  ArrowUpRight,
  BookOpen,
  Search,
  X,
} from 'lucide-react'
import { rooms, type Room } from './rooms'
import { useNotebook } from '../exploration/useNotebook'

const icons = { fisica: Atom, quimica: FlaskConical, computacao: CircuitBoard }
function RoomCard({ room, open }: { room: Room; open: () => void }) {
  const [stamp] = useNotebook('selo-' + room.id)
  const Icon = icons[room.id]
  return (
    <button className={'campus-card room-card ' + room.style} onClick={open}>
      <Icon aria-hidden="true" />
      <span>
        <strong>{room.name}</strong>
        <small>{room.place}</small>
        <small>{stamp ? 'Selo conquistado' : 'Entrar no laboratório'}</small>
      </span>
      <ArrowUpRight size={16} aria-hidden="true" />
    </button>
  )
}
function Lab({ room, close }: { room: Room; close: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const [value, setValue] = useState(2)
  const [talk, setTalk] = useState(false)
  const [answer, setAnswer] = useState<number | null>(null)
  const [secret, saveSecret] = useNotebook('segredo-' + room.id)
  const [stamp, saveStamp] = useNotebook('selo-' + room.id)
  useEffect(() => {
    modal.current?.showModal()
  }, [])
  return (
    <dialog
      ref={modal}
      className="challenge-dialog"
      aria-labelledby="room-title"
      onClose={close}
    >
      <div className="dialog-content lab-content">
        <button
          className="close-button"
          aria-label="Sair do laboratório"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        <span className="topic-tag">Laboratório de {room.name}</span>
        <h2 id="room-title">{room.place}</h2>
        <h3>{room.tool}</h3>
        <p>{room.intro}</p>
        <div className="instrument">
          <label htmlFor="instrument-control">{room.unit}</label>
          <span>
            <input
              id="instrument-control"
              type="range"
              min={1}
              max={room.max}
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
            />
            <b>{value}</b>
          </span>
          <div className={'meter meter-' + room.id} aria-hidden="true">
            {Array.from({ length: room.max }, (_, i) => (
              <i key={i} className={i < value ? 'lit' : ''} />
            ))}
          </div>
          <output htmlFor="instrument-control">{room.output(value)}</output>
        </div>
        <section aria-label="Sala de aula">
          <h3>Sala de {room.teacher}</h3>
          <p>Docente fictício do campus virtual</p>
          {!talk ? (
            <button
              className="button button-dark"
              onClick={() => setTalk(true)}
            >
              Conversar com {room.teacher}
            </button>
          ) : (
            <>
              <p className="speech">
                <b>{room.teacher}</b> · {room.question}
              </p>
              <div className="lab-options">
                {room.options.map((o, i) => (
                  <button
                    key={o}
                    className="choice"
                    onClick={() => {
                      setAnswer(i)
                      if (i === room.correct) saveStamp('1')
                    }}
                  >
                    {o}
                  </button>
                ))}
              </div>
              <div role="status">
                {answer !== null && (
                  <p className="speech">
                    {answer === room.correct
                      ? 'Selo do laboratório conquistado! ' + room.reason
                      : room.hint}
                  </p>
                )}
              </div>
            </>
          )}
          {stamp && <small>Selo de {room.name} no caderno</small>}
        </section>
        <details
          onToggle={(e) => {
            if (e.currentTarget.open) saveSecret('1')
          }}
        >
          <summary>
            <Search size={16} /> {room.object}
          </summary>
          <p>
            <b>{room.secret}.</b> {room.fact}
          </p>
        </details>
        {secret && <small>Curiosidade registrada no caderno.</small>}
      </div>
    </dialog>
  )
}
function Entry({ room }: { room: Room }) {
  const [secret] = useNotebook('segredo-' + room.id)
  const [stamp] = useNotebook('selo-' + room.id)
  return (
    <li>
      <strong>{room.name}</strong>
      <p>
        {stamp
          ? 'Selo conquistado.'
          : 'Resolva a pergunta da sala para ganhar o selo.'}{' '}
        {secret
          ? room.secret + '. ' + room.fact
          : 'Uma curiosidade espera por você no laboratório.'}
      </p>
    </li>
  )
}
export function Campus() {
  const [active, setActive] = useState<Room | null>(null)
  return (
    <section id="campus" tabIndex={-1} aria-labelledby="campus-title">
      <div className="section-heading">
        <h2 id="campus-title">
          <Map />
          Campus virtual
        </h2>
      </div>
      <div className="campus-map">
        <span className="plaza">Praça do LSD</span>
        <div className="campus-grid">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} open={() => setActive(room)} />
          ))}
        </div>
      </div>
      <details className="notebook">
        <summary>
          <BookOpen size={18} /> Caderno de descobertas
        </summary>
        <ul>
          {rooms.map((room) => (
            <Entry key={room.id} room={room} />
          ))}
        </ul>
      </details>
      {active && <Lab room={active} close={() => setActive(null)} />}
    </section>
  )
}
