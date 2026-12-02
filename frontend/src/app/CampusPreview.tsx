import { Atom, CodeXml, FlaskConical, Map } from 'lucide-react'

const laboratories = [
  {
    name: 'Física',
    description: 'Forças, movimento e energia',
    icon: Atom,
    style: 'lilac',
  },
  {
    name: 'Química',
    description: 'Matéria e transformações',
    icon: FlaskConical,
    style: 'peach',
  },
  {
    name: 'Computação',
    description: 'Lógica, código e robôs',
    icon: CodeXml,
    style: 'mint',
  },
]

export function CampusPreview() {
  return (
    <section id="campus" tabIndex={-1} aria-labelledby="campus-title">
      <div className="section-heading">
        <h2 id="campus-title">
          <Map aria-hidden="true" size={22} /> Campus virtual
        </h2>
        <span className="preview-tag">Prévia dos laboratórios</span>
      </div>
      <div className="campus-grid">
        {laboratories.map(({ name, description, icon: Icon, style }) => (
          <article className={`campus-card ${style}`} key={name}>
            <Icon size={24} aria-hidden="true" />
            <div>
              <h3>{name}</h3>
              <p>{description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
