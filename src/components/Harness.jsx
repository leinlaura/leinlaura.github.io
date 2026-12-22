import HarnessTerminal from './HarnessTerminal'
import styles from './Harness.module.css'

export default function Harness() {
  return (
    <section id="harness" className={styles.section}>
      <div className={styles.dir}>
        <span className={styles.ps}>~</span>/h
        <span className={styles.leader} aria-hidden="true" />
        <a className={styles.src} href="https://github.com/leinlaura/h-harness" target="_blank" rel="noopener noreferrer">github↗</a>
      </div>

      <div className={styles.body}>
        <div className={styles.copy}>
          <h2 className={styles.title}>h: a minimal agent harness</h2>
          <p className={styles.p}>
            One tool: bash. Memory the model keeps itself. Talks to a local
            llama.cpp router over the OpenAI-compatible API. No cloud calls,
            no framework.
          </p>
          <p className={styles.p}>
            The agent emits fenced bash blocks; the harness runs them and feeds
            the output back. After each session it distills what it learned into
            a plain <code>MEMORY.md</code>. Sessions are append-only JSONL logs.
          </p>
          <p className={styles.p}>
            Written twice: once in <code>python/</code>, once in <code>rust/</code>. Same tool,
            same loop; a way to compare the two implementations honestly.
          </p>
        </div>
        <HarnessTerminal />
      </div>
    </section>
  )
}
