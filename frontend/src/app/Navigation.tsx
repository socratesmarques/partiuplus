import { useSyncExternalStore } from 'react'
import { Compass, House, Map, Plus, Trophy } from 'lucide-react'

const navigation = [
  { id: 'inicio', label: 'Início', icon: House },
  { id: 'desafios', label: 'Desafios', icon: Compass },
  { id: 'progresso', label: 'Progresso', icon: Trophy },
  { id: 'campus', label: 'Campus', icon: Map },
]

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function currentSection() {
  return window.location.hash.slice(1) || 'inicio'
}

export function Brand() {
  return (
    <a href="#inicio" className="brand" aria-label="Partiu+, início">
      <span className="brand-mark" aria-hidden="true">
        <Plus size={24} strokeWidth={3.2} />
      </span>
      <span>
        partiu<span className="brand-plus">+</span>
      </span>
    </a>
  )
}

export function Navigation() {
  const current = useSyncExternalStore(subscribe, currentSection)
  return (
    <nav className="navigation" aria-label="Navegação principal">
      {navigation.map(({ id, label, icon: Icon }) => (
        <a
          href={`#${id}`}
          key={id}
          aria-current={current === id ? 'location' : undefined}
        >
          <Icon aria-hidden="true" size={20} strokeWidth={2.1} />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  )
}
