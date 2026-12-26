import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './AiBrief.module.css'

const ago = ts => {
  const m = Math.round((Date.now() / 1000 - ts) / 60)
  return m < 60 ? `${m}m ago` : `${Math.round(m / 60)}h ago`
}
const kfmt = n => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))

function Story({ s }) {
  return (
    <li>
      <a className={styles.t} href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>
      <span className={styles.meta}>
        {s.source === 'hacker news' ? s.domain : s.source}
        {s.discussion_url && (
          <> · <a href={s.discussion_url} target="_blank" rel="noopener noreferrer">{kfmt(s.comments)} comments</a></>
        )}
      </span>
    </li>
  )
}

export default function AiBrief() {
  const [brief, setBrief] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.title = 'today in ai — Laura Leinweber'
    fetch(`${import.meta.env.BASE_URL}ai-brief.json`, { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(setBrief)
      .catch(() => setFailed(true))
  }, [])

  const dateObj = brief?.generated ? new Date(brief.generated * 1000) : new Date()
  const date = dateObj.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).toLowerCase()

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link className={styles.back} to="/">‹ ~/</Link>
        <span className={styles.crumb}>ai</span>
      </div>

      <main className={styles.brief}>
        <div className={styles.date}>{date}</div>
        <h1>today in ai</h1>
        <p className={styles.sub}>
          {brief
            ? `${brief.topics.length} stories worth knowing, picked from ${brief.posts} posts · updated ${ago(brief.generated)}`
            : failed ? 'brief not available right now.' : 'loading…'}
        </p>

        {brief && (
          <>
            <ol className={styles.topics}>
              {brief.topics.map(t => (
                <li key={t.label} className={styles.topic}>
                  <h2>
                    <span>{t.label}</span>
                    {t.trending && <span className={styles.hot} title="more coverage than usual">● trending</span>}
                  </h2>
                  <ul className={styles.links}>
                    {t.links.map(s => <Story key={s.url} s={s} />)}
                  </ul>
                </li>
              ))}
            </ol>
            {brief.quick.length > 0 && (
              <section className={styles.topic}>
                <h2><span>quick links</span></h2>
                <ul className={`${styles.links} ${styles.quick}`}>
                  {brief.quick.map(s => <Story key={s.url} s={s} />)}
                </ul>
              </section>
            )}
          </>
        )}
      </main>

      <footer className="site-foot">
        {'// hacker news + ai engineering blogs · refreshed every 3h'}
      </footer>
    </div>
  )
}
