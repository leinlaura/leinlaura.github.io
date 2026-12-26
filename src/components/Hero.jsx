import styles from './Hero.module.css'

function Cmd({ c, children }) {
  return (
    <div className={styles.block}>
      <div className={styles.cmd}>
        <span className={styles.ps}>laura@dev</span>
        <span className={styles.sep}>:~$</span> {c}
      </div>
      <div className={styles.out}>{children}</div>
    </div>
  )
}

export default function Hero({ name, tagline, bio, stats, links }) {
  const paragraphs = bio.split(/\n\n+/)

  return (
    <section className={styles.hero} id="top">
      <div className={styles.split}>
        <div>
          <Cmd c="whoami">
            <h1 className={styles.name}>{name}</h1>
            <p className={styles.role}>{tagline}</p>
          </Cmd>

          <Cmd c="cat about.txt">
            {paragraphs.map((p, i) => <p key={i}>{p.replace(/\n/g, ' ')}</p>)}
          </Cmd>
        </div>

        {(stats?.length > 0 || links?.length > 0) && (
          <Cmd c="cat manifest">
            <table className={styles.kv}>
              <tbody>
                {(stats ?? []).map(s => (
                  <tr key={s.label}>
                    <td className={styles.k}>{s.label}</td>
                    <td className={styles.v}>{s.value}</td>
                  </tr>
                ))}
                {links?.length > 0 && (
                  <tr className={styles.linksRow}>
                    <td className={styles.k}>links</td>
                    <td className={styles.v}>
                      <span className={styles.inlineLinks}>
                        {links.map((l, i) => (
                          <span key={l.label}>
                            {i > 0 && <span className={styles.dot} aria-hidden="true"> · </span>}
                            <a href={l.href} target="_blank" rel="noopener noreferrer">
                              {l.label}↗
                            </a>
                          </span>
                        ))}
                      </span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Cmd>
        )}
      </div>
    </section>
  )
}
