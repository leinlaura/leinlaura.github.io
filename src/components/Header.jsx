import { Link } from 'react-router-dom'
import styles from './Header.module.css'

const SECTIONS = [
  { id: 'projects', label: 'projects' },
  { id: 'harness',  label: 'h' },
  { id: 'lab',      label: 'lab' },
]

export default function Header({ name, links }) {
  return (
    <header className={styles.header}>
      <a className={styles.name} href="#top">
        <span className={styles.ps}>~</span>/{name.replace(' ', '.')}
        <span className="cursor" aria-hidden="true" />
      </a>

      <nav className={styles.nav}>
        {SECTIONS.map(s => (
          <a key={s.id} href={`#${s.id}`} className={styles.tab}>[ {s.label} ]</a>
        ))}
        <Link to="/ai" className={styles.tab}>[ ai today ]</Link>
      </nav>

      <div className={styles.links}>
        {links.map(l => (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label}↗
          </a>
        ))}
      </div>
    </header>
  )
}
