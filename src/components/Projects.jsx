import { Link } from 'react-router-dom'
import styles from './Index.module.css'

export default function Projects({ projects }) {
  return (
    <section id="projects" className={styles.section}>
      <div className={styles.dir}>
        <span className={styles.ps}>~</span>/projects
        <span className={styles.leader} aria-hidden="true" />
        <span className={styles.count}>{String(projects.length).padStart(3, '0')}</span>
      </div>

      <ul>
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Link className={styles.row} to={`/project/${p.slug}`}>
              <span className={styles.idx}>{String(i + 1).padStart(3, '0')}</span>
              <span className={styles.main}>
                <span className={styles.title}>{p.title}</span>
                <span className={styles.desc}>{p.description}</span>
              </span>
              <span className={styles.tags}>
                {(p.tech ?? []).map(t => <span key={t} className={styles.tag}>{t}</span>)}
              </span>
              <span className={styles.arrow}>→</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
