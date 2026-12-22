import { useState, useEffect, useRef } from 'react'
import styles from './Harness.module.css'

/* A canned `h` session. Types:
   cmd  — shell command ($ ...)
   in   — user prompt inside h (› ...)
   tool — bash block the model emits
   out  — tool/system output (dim)
   res  — assistant reply (text)
*/
const SCRIPT = [
  { t: 'cmd',  s: 'h' },
  { t: 'out',  s: 'h 0.1 · llama.cpp @ localhost:9931 · model: devstral-small-2' },
  { t: 'in',   s: 'what does this project build?' },
  { t: 'tool', s: 'ls && head -8 Cargo.toml' },
  { t: 'out',  s: 'LICENSE  README.md  src/  Cargo.toml\nname = "h-harness"\nversion = "0.1.0"\nedition = "2021"' },
  { t: 'res',  s: 'A Rust CLI named `h`: a minimal agent harness. One bash tool, plus a MEMORY.md the model maintains itself.' },
  { t: 'in',   s: '/remember prefers small tools over frameworks' },
  { t: 'out',  s: 'memory: +1 line → MEMORY.md' },
  { t: 'in',   s: '/quit' },
  { t: 'out',  s: 'session a3f9c2 → ~/.h/sessions/2026-12-22.md' },
]

const DELAY = { cmd: 700, in: 800, tool: 600, out: 420, res: 1100 }

function Line({ t, s }) {
  if (t === 'cmd')  return <div className={styles.l}><span className={styles.pCmd}>$ </span>{s}</div>
  if (t === 'in')   return <div className={styles.l}><span className={styles.pIn}>› </span><span className={styles.in}>{s}</span></div>
  if (t === 'tool') return <div className={styles.tool}><span className={styles.toolTag}>bash</span>{s}</div>
  if (t === 'res')  return <div className={styles.l}><span className={styles.pRes}>» </span><span className={styles.res}>{s}</span></div>
  return <div className={`${styles.l} ${styles.out}`}>{s}</div>
}

export default function HarnessTerminal() {
  const [shown, setShown]   = useState(0)
  const [playing, setPlaying] = useState(false)
  const boxRef = useRef(null)

  useEffect(() => {
    if (!playing || shown >= SCRIPT.length) return
    const id = setTimeout(() => setShown(n => n + 1), DELAY[SCRIPT[shown].t] ?? 500)
    return () => clearTimeout(id)
  }, [playing, shown])

  useEffect(() => {
    if (shown >= SCRIPT.length) setPlaying(false)
    boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight })
  }, [shown])

  const done = shown >= SCRIPT.length

  return (
    <div className={styles.term}>
      <div className={styles.termBar}>
        <span className={styles.termTitle}>h: canned session replay</span>
        <div className={styles.controls}>
          {!done && <button onClick={() => setPlaying(p => !p)}>{playing ? '[ pause ]' : '[ run ]'}</button>}
          {!done && <button onClick={() => setShown(n => n + 1)} disabled={playing}>[ step ]</button>}
          {shown > 0 && <button onClick={() => { setPlaying(false); setShown(0) }}>[ reset ]</button>}
        </div>
      </div>
      <div className={styles.termBody} ref={boxRef}>
        {shown === 0 && <div className={styles.l}><span className={styles.pCmd}>$ </span><span className={styles.idle}>press [ run ] to replay a session</span><span className="cursor" /></div>}
        {SCRIPT.slice(0, shown).map((l, i) => <Line key={i} {...l} />)}
      </div>
    </div>
  )
}
