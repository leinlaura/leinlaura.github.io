import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { PROJECTS } from '../data/projects'
import ProjectGraphic from './ProjectGraphic'
import styles from './ProjectDetail.module.css'

// Vite eagerly maps all MDX files in src/content/
const contentModules = import.meta.glob('../content/*.mdx')

export default function ProjectDetail() {
  const { slug }   = useParams()
  const index      = PROJECTS.findIndex(p => p.slug === slug)
  const project    = PROJECTS[index]
  const prev       = index > 0 ? PROJECTS[index - 1] : null
  const next       = index >= 0 && index < PROJECTS.length - 1 ? PROJECTS[index + 1] : null

  const [Content, setContent] = useState(null)
  const [loading, setLoading] = useState(true)
  const titleRef = useRef(null)
  const prevSlugRef = useRef(slug)

  useEffect(() => {
    document.title = project ? `${project.title} — Laura Leinweber` : 'project not found — Laura Leinweber'
  }, [project])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (prevSlugRef.current !== slug) {
      prevSlugRef.current = slug
      titleRef.current?.focus({ preventScroll: true })
    }
    setContent(null)
    setLoading(true)
    const key = `../content/${slug}.mdx`
    if (contentModules[key]) {
      contentModules[key]().then(mod => {
        setContent(() => mod.default)
        setLoading(false)
      })
    } else {
      setLoading(false)
    }
  }, [slug])

  if (!project) {
    return (
      <main className={styles.notFound}>
        <Link className={styles.back} to="/#projects">‹ ~/projects</Link>
        <p>project not found.</p>
      </main>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link className={styles.back} to="/#projects">‹ ~/projects</Link>
        <span className={styles.crumb}>/{project.slug}</span>
        {project.link && (
          <a className={styles.link} href={project.link} target="_blank" rel="noopener noreferrer">
            src ↗
          </a>
        )}
      </div>

      <main className={styles.content}>
        <div className={styles.meta}>
          {(project.domain ?? []).map(t => (
            <span key={t} className={styles.tag}>{t}</span>
          ))}
          {(project.tech ?? []).map(t => (
            <span key={t} className={`${styles.tag} ${styles.tagTech}`}>{t}</span>
          ))}
        </div>

        <h1 ref={titleRef} tabIndex={-1} className={styles.title}>{project.title}</h1>

        <div className={styles.banner}>
          {project.image
            ? <img src={project.image} alt={project.title} className={styles.bannerImg} />
            : <div className={styles.bannerGraphic}>
                <ProjectGraphic index={index} accent="#5AF78E" dim="#2A2A2A" />
              </div>
          }
        </div>

        <div className={styles.mdx}>
          {loading
            ? null
            : Content
              ? <Content />
              : <p className={styles.empty}>{'// no write-up yet — work in progress'}</p>
          }
        </div>

        {(prev || next) && (
          <nav className={styles.pager} aria-label="Project navigation">
            {prev
              ? <Link className={styles.pagerLink} to={`/project/${prev.slug}`}>← {prev.title}</Link>
              : <span />}
            {next && (
              <Link className={`${styles.pagerLink} ${styles.pagerNext}`} to={`/project/${next.slug}`}>
                {next.title} →
              </Link>
            )}
          </nav>
        )}
      </main>
    </div>
  )
}
