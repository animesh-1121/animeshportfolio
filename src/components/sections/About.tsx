import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { EMAIL } from "@/data/content"
import { prefersReducedMotion } from "@/hooks/use-reduced-motion"

const TRACE: [string, string, string][] = [
  ["gemini", "a1", 'draft → "Rollout verified across 3 regions."'],
  ["gpt-4o", "a2", "critic → claim 2 unsupported: no eu-west log"],
  ["claude", "a3", "critic → agrees; requests evidence for claim 2"],
  ["gemini", "a1", 'revise → "Verified in 2 of 3 regions."'],
  ["gpt-4o", "a2", "check → supported · confidence 0.91"],
  ["claude", "a3", "check → supported · confidence 0.97"],
  ["council", "ok", "✓ consensus 0.96 · 2 passes · 1.4s"],
]
const LOOP = 8000

/** "Scene 01": an agent trace that plays on a loop with a timecode, pausable, only while on screen. */
function Scene() {
  const tile = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(prefersReducedMotion())
  const [elapsed, setElapsed] = useState(prefersReducedMotion() ? LOOP - 1 : 0)
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  useEffect(() => {
    let visible = false, last: number | null = null, raf = 0, t = elapsed
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0.2 })
    if (tile.current) io.observe(tile.current)
    const loop = (now: number) => {
      if (last == null) last = now
      const dt = now - last
      last = now
      if (!pausedRef.current && visible) { t = (t + dt) % LOOP; setElapsed(t) }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const shown = Math.floor((elapsed / LOOP) * (TRACE.length + 1.2))
  return (
    <div className="bento-card bento-item-6 scene-tile" ref={tile}>
      <div className="scene-left">
        <div className="scene-label"><span className="rec" /><span>SCENE 01</span><span>· now building</span></div>
        <div className="scene-headline">Three models argue.<br /><em>One answer survives.</em></div>
        <div className="scene-controls">
          <button className="ghost-btn" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "▶ Play" : "❚❚ Pause"}</button>
          <div className="scene-bar"><span style={{ width: `${(elapsed / LOOP) * 100}%` }} /></div>
          <span>{`00:0${Math.floor(elapsed / 1000)} / 00:08`}</span>
        </div>
      </div>
      <div className="scene-right" aria-hidden="true">
        {TRACE.map(([who, cls, msg], i) => (
          <div className={"trace-line" + (i < shown ? " on" : "")} key={i}>
            <span className="t">{`00:0${i}`}</span>
            <span className={cls} style={{ whiteSpace: "pre" }}>{who.padEnd(8, " ")}</span>
            {msg}
          </div>
        ))}
      </div>
    </div>
  )
}

function IstClock() {
  const fmt = useRef(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }))
  const [now, setNow] = useState(() => fmt.current.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setNow(fmt.current.format(new Date())), 1000)
    return () => clearInterval(id)
  }, [])
  return <div className="ist-clock-display">{now} IST</div>
}

type Shot = { src: string; caption: string }

function PhotoModal({ shot, onClose }: { shot: Shot | null; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!shot) return
    const last = document.activeElement as HTMLElement | null
    close.current?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", key)
    return () => { document.removeEventListener("keydown", key); last?.focus() }
  }, [shot, onClose])
  return (
    <div className={"photo-modal-overlay" + (shot ? " active" : "")} role="dialog" aria-modal="true" aria-label="Photo" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="photo-modal-content">
        {shot && <img alt={shot.caption} className="photo-modal-img" src={shot.src} />}
        <div className="photo-modal-caption"><span>{shot?.caption}</span><button className="photo-modal-close" type="button" ref={close} onClick={onClose}>Close ✕</button></div>
      </div>
    </div>
  )
}

const BENTO = [
  { cls: "bento-item-1", src: "/assets/technex-poster.png", alt: "Junior Technex 3.0 poster design", caption: "Junior Technex 3.0 event poster designed for St. Vincent Pallotti", tag: <><span className="bento-chip-pill">Poster Design · Technex 3.0</span><span style={{ fontSize: 11, opacity: 0.9 }}>pallotti // 2026</span></> },
  { cls: "bento-item-2", src: "/assets/workspace.jpg", alt: "Workspace setup", caption: "Coding workspace & model inference setup", tag: <><span>workspace // desk</span><span className="bento-chip-pill">AI Dev Setup</span></> },
  { cls: "bento-item-3", src: "/assets/hackathon.jpg", alt: "Hackathon sprint", caption: "Hackathon sprint with the team", tag: <span>hackathon // 4x podium</span> },
  { cls: "bento-item-4", src: "/assets/mentoring.jpg", alt: "ATAL Labs mentoring", caption: "Mentoring school students on IoT and AI at ATAL Labs", tag: <span>mentoring // ATAL Labs robotics &amp; AI</span> },
]

export function About() {
  const [shot, setShot] = useState<Shot | null>(null)
  return (
    <section id="about">
      <div className="section-eyebrow"><span>about me</span><span className="chip">gallery &amp; bento</span></div>
      <h2 className="about-title reveal">Hi, I'm Animesh</h2>
      <p className="about-sub reveal">Founder and AI engineer, based in Nagpur, India.</p>

      <div className="bento-gallery-grid reveal-stagger">
        {BENTO.map((b) => (
          <button key={b.cls} className={"bento-card " + b.cls} type="button" data-full={b.src} onClick={() => setShot({ src: b.src, caption: b.caption })}>
            <div className="bento-media"><img alt={b.alt} src={b.src} loading="lazy" /><div className="bento-overlay" />
              <div className="bento-tag">{b.tag}</div></div>
          </button>
        ))}
        <div className="bento-card bento-item-5">
          <div>
            <span className="bento-stat-chip"><span style={{ display: "inline-block", width: 5, height: 5, borderRadius: "50%", background: "#10B981" }} />Academic &amp; Build Track</span>
            <div className="bento-stat-headline">8.82 CGPA · CSBS @ Pallotti · Nagpur</div>
          </div>
          <div className="bento-stat-foot"><span>DS Minor · 4x Podium</span><span style={{ color: "#60A5FA" }}>2024—2028</span></div>
        </div>
        <Scene />
      </div>

      <Link className="gallery-link-card reveal" to="/gallery">
        <div><div className="glc-title">See the full journey</div><div className="glc-sub">Every hackathon, poster and mentoring session, in one gallery.</div></div>
        <span className="glc-arrow" aria-hidden="true">→</span>
      </Link>

      <div className="about-details-grid reveal">
        <div className="about-text-card">
          <p>I build reliable, scalable systems where <strong>Data Engineering, MLOps and AI Systems</strong> meet: data pipelines, backend services and LLM integration that turn ideas into working applications. I'm in my third year at <strong>St. Vincent Pallotti College of Engineering and Technology</strong>, Nagpur (CGPA 8.82).</p>
          <p>Alongside that I run <strong>Adrix</strong>, an agency for AI-generated content and AI ads: with a team of 7–8 we've grown three YouTube channels past 100K subscribers, taken an Instagram page to 300K+ views in a week and built a nursing course website with 900+ users. I also lead the <strong>Ignite Forum</strong> as president and have taken 10+ STEM sessions at an Atal Tinkering Lab with VIBHA.</p>
          <p>I've finished on the podium at four hackathons and reached the finals of 10+, including leading Team Crack Jack to 1st at <strong>TECHELONS 2026</strong> and 1st at <strong>Engineering India Day Expo 2025</strong>. I've also done posters, reels and event shoots for Technex, HacKronyX and FLAIR.</p>
        </div>
        <div className="location-status-card">
          <div>
            <div className="status-badge-live"><span className="live-pulse-dot" /><span>Nagpur, India</span></div>
            <IstClock />
            <div className="ist-subtext">Indian Standard Time (UTC +5:30)</div>
          </div>
          <div style={{ marginTop: 24, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 6 }}>Open for opportunities</div>
            <a className="pill-btn primary" href={`mailto:${EMAIL}`} style={{ fontSize: 12, padding: "5px 12px", width: "100%", justifyContent: "center" }}>Get in touch</a>
          </div>
        </div>
      </div>
      <PhotoModal shot={shot} onClose={() => setShot(null)} />
    </section>
  )
}
