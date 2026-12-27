import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import styles from './Header.module.css'

const SECTIONS = [
  { id: 'projects', label: 'projects' },
  { id: 'harness',  label: 'harness' },
  { id: 'lab',      label: 'lab' },
]

export default function Header({ name, links }) {
  const [active, setActive] = useState('')
  const headerRef = useRef(null)

  useEffect(() => {
    const update = () => {
      const els = SECTIONS.map(s => document.getElementById(s.id)).filter(Boolean)
      if (!els.length) return

      const headerH = headerRef.current?.getBoundingClientRect().height ?? 52
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4

      if (atBottom) {
        setActive(els[els.length - 1].id)
        return
      }

      let current = ''
      for (const el of els) {
        if (el.getBoundingClientRect().top <= headerH + 24) {
          current = el.id
        }
      }
      setActive(current)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    window.addEventListener('hashchange', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('hashchange', update)
    }
  }, [])

  return (
    <header ref={headerRef} className={styles.header}>
      <a className={styles.name} href="#top">
        <span className={styles.ps}>~</span>/{name.replace(' ', '.')}
        <span className="cursor" aria-hidden="true" />
      </a>

      <nav className={styles.nav} aria-label="Primary">
        {SECTIONS.map(s => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className={`${styles.tab} ${active === s.id ? styles.tabActive : ''}`}
            aria-current={active === s.id ? 'location' : undefined}
          >
            [ {s.label} ]
          </a>
        ))}
        <span className={styles.navSep} aria-hidden="true" />
        <Link to="/ai" className={`${styles.tab} ${styles.tabRoute}`}>[ ai today → ]</Link>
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
