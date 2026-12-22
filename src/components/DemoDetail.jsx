import { useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { DEMOS } from '../data/demos'
import styles from './DemoDetail.module.css'

export default function DemoDetail() {
  const { slug }   = useParams()
  const navigate   = useNavigate()
  const demo       = DEMOS.find(d => d.slug === slug)

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [slug])

  if (!demo) {
    return (
      <div className={styles.notFound}>
        <button className={styles.back} onClick={() => navigate('/')}>‹ ~/lab</button>
        <p>demo not found.</p>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button className={styles.back} onClick={() => navigate('/')}>‹ ~/lab</button>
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
