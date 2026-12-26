import { useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { ABOUT }    from './data/about'
import { PROJECTS } from './data/projects'
import { DEMOS }    from './data/demos'

import Header        from './components/Header'
import Hero          from './components/Hero'
import Projects      from './components/Projects'
import Harness       from './components/Harness'
import Lab           from './components/Lab'
import ProjectDetail from './components/ProjectDetail'
import DemoDetail    from './components/DemoDetail'
import AiBrief       from './components/AiBrief'

function MainLayout() {
  const { hash } = useLocation()

  useEffect(() => {
    document.title = 'Laura Leinweber'
  }, [])

  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'instant' })
  }, [hash])

  return (
    <>
      <a className="skip-link" href="#main">skip to content</a>
      <Header name={ABOUT.name} links={ABOUT.links} />
      <main id="main">
        <Hero name={ABOUT.name} tagline={ABOUT.tagline} bio={ABOUT.bio} stats={ABOUT.stats} links={ABOUT.links} />
        <Projects projects={PROJECTS} />
        <Harness />
        <Lab demos={DEMOS} />
      </main>
      <footer className="site-foot">
        <span>{'// eof'}</span>
        <div className="foot-links">
          {ABOUT.links.map(l => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}↗
            </a>
          ))}
        </div>
      </footer>
    </>
  )
}

function NotFound() {
  useEffect(() => {
    document.title = '404 — Laura Leinweber'
  }, [])

  return (
    <main style={{ padding: '48px var(--px)', color: 'var(--dim)' }}>
      <Link to="/" style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>‹ ~/</Link>
      <h1 style={{ fontSize: '1.25rem', color: 'var(--text)', marginTop: '20px' }}>404: path not found</h1>
      <p style={{ marginTop: '8px', fontSize: '0.8125rem' }}>
        Nothing lives at this route. Head back to the index.
      </p>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/"              element={<MainLayout />} />
      <Route path="/project/:slug" element={<ProjectDetail />} />
      <Route path="/demo/:slug"    element={<DemoDetail />} />
      <Route path="/ai"            element={<AiBrief />} />
      <Route path="*"              element={<NotFound />} />
    </Routes>
  )
}
