import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './Header.module.css'

const SECTIONS = [
  { id: 'projects', label: 'projects' },
  { id: 'harness',  label: 'harness' },
  { id: 'lab',      label: 'lab' },
]

export default function Header({ name, links }) {
  const [active, setActive] = useState('')

  useEffect(() => {
    const els = SECTIONS.map(s => document.getElementById(s.id)).filter(Boolean)
    if (!els.length) return

    const obs = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length) setActive(visible[0].target.id)
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
    )
    els.forEach(el => obs.observe(el))

    const onScroll = () => {
      if (window.scrollY < 120) setActive('')
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      obs.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <header className={styles.header}>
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
