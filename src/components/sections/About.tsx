import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { EMAIL } from "@/data/content"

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
  { cls: "bento-item-1", src: "/assets/gallery/techelons-2026.webp", pos: "50% 60%", alt: "Receiving the TECHELONS 2026 hackathon award on stage", caption: "TECHELONS 2026: problem statement winner, leading Team Crack Jack", tag: <><span className="bento-chip-pill">Hackathon · 1st place</span><span style={{ fontSize: 11, opacity: 0.9 }}>techelons // 2026</span></> },
  { cls: "bento-item-2", src: "/assets/gallery/vibha-new-english-lab.webp", pos: "62% 45%", alt: "Teaching school students in an ATAL Tinkering Lab", caption: "Running a VIBHA session in an ATAL Tinkering Lab", tag: <><span>mentoring // ATAL lab</span><span className="bento-chip-pill">VIBHA</span></> },
  { cls: "bento-item-3", src: "/assets/gallery/central-india-hackathon-debug.webp", pos: "50% 45%", alt: "Pair coding at Central India Hackathon", caption: "Heads down at Central India Hackathon", tag: <span>hackathon // build mode</span> },
  { cls: "bento-item-4", src: "/assets/gallery/tedx-nagpur-salon-panel.webp", pos: "50% 50%", alt: "AI for Social Good panel at TEDxNagpur Salon 2026", caption: "TEDxNagpur Salon 2026: the AI for Social Good panel", tag: <span>community // TEDxNagpur Salon</span> },
]

export function About() {
  const [shot, setShot] = useState<Shot | null>(null)
  return (
    <section id="about">
      <div className="section-eyebrow"><span>about me</span><span className="chip">in real life</span></div>
      <h2 className="about-title reveal">Hi, I'm Animesh</h2>
      <p className="about-sub reveal">Founder and AI engineer, based in Nagpur, India.</p>

      <div className="bento-gallery-grid reveal-stagger">
        {BENTO.map((b) => (
          <button key={b.cls} className={"bento-card " + b.cls} type="button" data-full={b.src} onClick={() => setShot({ src: b.src, caption: b.caption })}>
            <div className="bento-media"><img alt={b.alt} src={b.src} loading="lazy" style={{ objectPosition: b.pos }} /><div className="bento-overlay" />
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
      </div>

      <Link className="gallery-link-card reveal" to="/gallery">
        <div><div className="glc-title">See the full journey</div><div className="glc-sub">Hackathons, ATAL lab sessions, community events and campus life, in one gallery.</div></div>
        <span className="glc-arrow" aria-hidden="true">→</span>
      </Link>

      <div className="about-details-grid reveal">
        <div className="about-text-card">
          <p>I build reliable, scalable systems where <strong>Data Engineering, MLOps and AI Systems</strong> meet: data pipelines, backend services and LLM integration that turn ideas into working applications. I'm in my third year at <strong>St. Vincent Pallotti College of Engineering and Technology</strong>, Nagpur (CGPA 8.82).</p>
          <p>Alongside that I run <strong>Adrix</strong>, an agency for AI-generated content and AI ads: with a team of 7–8 we've grown two farming YouTube channels to 50K+ subscribers each, both monetised, grown an Instagram page by 1,000 followers in three days and built a nursing course website with 900+ users. I also lead the <strong>Ignite Forum</strong> as president and have taken 10+ STEM sessions at an Atal Tinkering Lab with VIBHA.</p>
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
            <a className="pill-btn" href="/Animesh_Tajne_Resume.pdf" download="Animesh_Tajne_Resume.pdf" style={{ fontSize: 12, padding: "5px 12px", width: "100%", justifyContent: "center", marginTop: 8 }}>Download resume ↓</a>
          </div>
        </div>
      </div>
      <PhotoModal shot={shot} onClose={() => setShot(null)} />
    </section>
  )
}
