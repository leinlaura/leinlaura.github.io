import { Link } from 'react-router-dom'
import styles from './Index.module.css'

export default function Lab({ demos }) {
  return (
    <section id="lab" className={styles.section}>
      <div className={styles.dir}>
        <span className={styles.ps}>~</span>/lab
        <span className={styles.leader} aria-hidden="true" />
        <span className={styles.count}>{String(demos.length).padStart(3, '0')}</span>
      </div>

      <ul>
        {demos.map((d, i) => (
          <li key={d.slug}>
            <Link className={styles.row} to={d.href ?? `/demo/${d.slug}`}>
              <span className={styles.idx}>{String(i + 1).padStart(3, '0')}</span>
              <span className={styles.main}>
                <span className={styles.title}>{d.title}</span>
                <span className={styles.desc}>{d.desc}</span>
              </span>
              <span className={styles.tags}>
                {(d.tech ?? []).map(t => <span key={t} className={styles.tag}>{t}</span>)}
              </span>
              <span className={styles.arrow}>→</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
