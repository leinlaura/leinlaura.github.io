import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { PROJECTS } from '../data/projects'
import ProjectGraphic from './ProjectGraphic'
import styles from './ProjectDetail.module.css'

// Vite eagerly maps all MDX files in src/content/
const contentModules = import.meta.glob('../content/*.mdx')

export default function ProjectDetail() {
  const { slug }   = useParams()
  const navigate   = useNavigate()
  const index      = PROJECTS.findIndex(p => p.slug === slug)
  const project    = PROJECTS[index]

  const [Content, setContent] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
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
      <div className={styles.notFound}>
        <button className={styles.back} onClick={() => navigate('/')}>‹ ~/projects</button>
        <p>project not found.</p>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button className={styles.back} onClick={() => navigate('/')}>‹ ~/projects</button>
        <span className={styles.crumb}>/{project.slug}</span>
        {project.link && (
          <a className={styles.link} href={project.link} target="_blank" rel="noopener noreferrer">
            src ↗
          </a>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.meta}>
          {(project.domain ?? []).map(t => (
            <span key={t} className={styles.tag}>{t}</span>
          ))}
          {(project.tech ?? []).map(t => (
            <span key={t} className={`${styles.tag} ${styles.tagTech}`}>{t}</span>
          ))}
        </div>

        <h1 className={styles.title}>{project.title}</h1>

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
      </div>
    </div>
  )
}
