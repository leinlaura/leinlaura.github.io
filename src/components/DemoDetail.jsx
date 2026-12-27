import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { DEMOS } from '../data/demos'
import styles from './DemoDetail.module.css'

export default function DemoDetail() {
  const { slug }   = useParams()
  const demo       = DEMOS.find(d => d.slug === slug)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.title = demo ? `${demo.title} — Laura Leinweber` : 'demo not found — Laura Leinweber'
  }, [slug, demo])

  if (!demo) {
    return (
      <main className={styles.notFound}>
        <Link className={styles.back} to="/#lab">‹ ~/lab</Link>
        <p>demo not found.</p>
      </main>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link className={styles.back} to="/#lab">‹ ~/lab</Link>
        <span className={styles.title}>{demo.title}</span>
        {demo.project && (
          <Link className={styles.link} to={`/project/${demo.project}`}>write-up →</Link>
        )}
        <a className={styles.link} href={demo.src} target="_blank" rel="noopener noreferrer">
          open full window ↗
        </a>
      </div>
      <iframe src={demo.src} title={demo.title} className={styles.frame} />
    </div>
  )
}
