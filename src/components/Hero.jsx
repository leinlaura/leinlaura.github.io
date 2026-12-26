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

export default function Hero({ name, tagline, bio, stats }) {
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

        {stats?.length > 0 && (
          <Cmd c="cat manifest">
            <table className={styles.kv}>
              <tbody>
                {stats.map(s => (
                  <tr key={s.label}>
                    <td className={styles.k}>{s.label}</td>
                    <td className={styles.v}>{s.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Cmd>
        )}
      </div>
    </section>
  )
}
