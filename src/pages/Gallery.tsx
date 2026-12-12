import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { HeroTitle } from "@/components/site/HeroTitle"
import { Nav } from "@/components/site/Nav"
import { Cta } from "@/components/site/Cta"
import { Footer } from "@/components/site/Footer"
import { gallery as raw, type Photo } from "@/data/content"
import { useReveal } from "@/hooks/use-reveal"
import { prefersReducedMotion } from "@/hooks/use-reduced-motion"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
type P = Photo & { d: Date }

const fmtDate = (p: P) => {
  if (isNaN(+p.d) || p.date.length === 4) return p.date
  return p.date.length === 7 ? `${MONTHS[p.d.getMonth()]} ${p.d.getFullYear()}` : `${p.d.getDate()} ${MONTHS[p.d.getMonth()]} ${p.d.getFullYear()}`
}

/** 3D ring of photos: drag (or arrow keys) to spin, eases back to a slow idle spin, click a photo to open it. */
function SpinRing({ photos, onOpen }: { photos: P[]; onOpen: (p: P) => void }) {
  const stage = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const items = useMemo(() => {
    const reps = Math.max(1, Math.ceil(8 / photos.length))
    return Array.from({ length: Math.min(photos.length * reps, 14) }, (_, k) => photos[k % photos.length])
  }, [photos])
  const moved = useRef(0)

  useEffect(() => {
    const st = stage.current, rg = ring.current
    if (!st || !rg) return
    const n = items.length
    const reduced = prefersReducedMotion()
    const kids = [...rg.children] as HTMLElement[]
    const layout = () => {
      const r = (innerWidth < 768 ? 190 : 330) * Math.max(1, n / 8)
      kids.forEach((it, i) => { it.style.transform = `rotateY(${(360 / n) * i}deg) translateZ(${r}px)` })
    }
    layout()
    let angle = 0, vel = reduced ? 0 : -0.12, dragging = false, lastX = 0, raf = 0
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; moved.current = 0; st.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      moved.current += Math.abs(dx)
      angle += dx * 0.35
      vel = dx * 0.35
    }
    const up = () => { dragging = false }
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") { angle += 360 / n; vel = 0 }
      if (e.key === "ArrowRight") { angle -= 360 / n; vel = 0 }
    }
    const tick = () => {
      if (!dragging) {
        angle += vel
        vel += ((reduced ? 0 : -0.12) - vel) * 0.03
      }
      rg.style.transform = `rotateX(-6deg) rotateY(${angle}deg)`
      raf = requestAnimationFrame(tick)
    }
    tick()
    st.addEventListener("pointerdown", down)
    st.addEventListener("pointermove", move)
    st.addEventListener("pointerup", up)
    st.addEventListener("pointercancel", up)
    st.addEventListener("keydown", key)
    addEventListener("resize", layout)
    return () => {
      cancelAnimationFrame(raf)
      st.removeEventListener("pointerdown", down)
      st.removeEventListener("pointermove", move)
      st.removeEventListener("pointerup", up)
      st.removeEventListener("pointercancel", up)
      st.removeEventListener("keydown", key)
      removeEventListener("resize", layout)
    }
  }, [items])

  return (
    <>
      <div className="spin-stage" ref={stage} tabIndex={0} aria-label="Photo carousel. Drag, or use the arrow keys, to spin.">
        <div className="spin-ring" ref={ring}>
          {items.map((p, k) => (
            // a click (not a drag) opens the photo
            <div className="spin-item" key={k} onClick={() => { if (moved.current <= 6) onOpen(p) }}>
              <img src={p.src} alt="" draggable={false} loading="lazy" />
              <span>{p.title}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="spin-hint" aria-hidden="true">⇆ DRAG TO SPIN · CLICK TO OPEN</p>
    </>
  )
}

function Tile({ p, idx, onOpen }: { p: P; idx: number; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect() } }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <button ref={ref} type="button" className={"g-tile" + (p.featured ? " featured" : "") + (loaded ? " loaded" : "")} aria-label={`Open photo: ${p.title}`} style={{ transitionDelay: `${(idx % 6) * 60}ms` }} onClick={onOpen}>
      <img src={p.src} alt={p.title} loading="lazy" decoding="async" onLoad={() => setLoaded(true)} />
      <span className="g-cap"><span className="g-title">{p.title}</span><span className="g-date">{fmtDate(p) + (p.place ? " · " + p.place : "")}</span></span>
      {p.tag && <span className="g-tag">{p.tag}</span>}
    </button>
  )
}

function Lightbox({ list, index, onIndex, onClose }: { list: P[]; index: number | null; onIndex: (i: number) => void; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null)
  const [imgIn, setImgIn] = useState(false)
  const sx = useRef<number | null>(null)
  const open = index != null
  const n = list.length
  const show = useCallback((i: number) => { setImgIn(false); onIndex((i + n) % n) }, [n, onIndex])

  useEffect(() => {
    if (!open) return
    const last = document.activeElement as HTMLElement | null
    document.body.style.overflow = "hidden"
    closeBtn.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowLeft") show((index ?? 0) - 1)
      if (e.key === "ArrowRight") show((index ?? 0) + 1)
    }
    document.addEventListener("keydown", key)
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; last?.focus() }
  }, [open, index, onClose, show])

  if (!open) return null
  const p = list[index]
  return (
    <div
      className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      onTouchStart={(e) => { sx.current = e.touches[0].clientX }}
      onTouchEnd={(e) => {
        if (sx.current == null) return
        const dx = e.changedTouches[0].clientX - sx.current
        sx.current = null
        if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1))
      }}
    >
      <button className="lb-btn lb-close" type="button" aria-label="Close" ref={closeBtn} onClick={onClose}>✕</button>
      {n > 1 && <button className="lb-btn lb-prev" type="button" aria-label="Previous photo" onClick={() => show(index - 1)}>←</button>}
      <figure className="lb-figure">
        <img key={p.src} className={imgIn ? "in" : ""} src={p.src} alt={p.title} onLoad={() => setImgIn(true)} />
        <figcaption>
          <div className="lb-top"><span>{p.title}</span><span className="lb-count">{`${index + 1} / ${n}`}</span></div>
          <div className="lb-sub">{[fmtDate(p), p.place, p.tag].filter(Boolean).join(" · ")}</div>
          <p className="lb-note">{p.note || ""}</p>
        </figcaption>
      </figure>
      {n > 1 && <button className="lb-btn lb-next" type="button" aria-label="Next photo" onClick={() => show(index + 1)}>→</button>}
    </div>
  )
}

export default function Gallery() {
  useReveal()
  useEffect(() => {
    document.body.classList.add("page-gallery")
    document.title = "Journey — Animesh Tajne"
    return () => { document.body.classList.remove("page-gallery"); document.title = "Animesh Tajne — Founder of Adrix · AI Engineer" }
  }, [])

  const photos = useMemo<P[]>(
    () => raw.filter((p) => p.src && p.date)
      .map((p) => ({ ...p, d: new Date(p.date.length === 7 ? p.date + "-01" : p.date) }))
      .sort((a, b) => +b.d - +a.d),
    [],
  )
  const tags = useMemo(() => ["all", ...new Set(photos.map((p) => p.tag).filter(Boolean) as string[])], [photos])
  const [tag, setTag] = useState("all")
  const [view, setView] = useState<"timeline" | "grid">(() => {
    try { return (localStorage.getItem("gallery-view") as "timeline" | "grid") || "timeline" } catch { return "timeline" }
  })
  const [lb, setLb] = useState<number | null>(null)
  const visible = photos.filter((p) => tag === "all" || p.tag === tag)
  const years = [...new Set(photos.map((p) => p.d.getFullYear()))]
  const places = new Set(photos.map((p) => p.place).filter(Boolean))

  const chooseView = (v: "timeline" | "grid") => {
    setView(v)
    try { localStorage.setItem("gallery-view", v) } catch { /* storage blocked */ }
  }
  const byYear = useMemo(() => {
    const m = new Map<number, P[]>()
    visible.forEach((p) => { const y = p.d.getFullYear(); if (!m.has(y)) m.set(y, []); m.get(y)!.push(p) })
    return [...m]
  }, [visible])

  let running = 0
  return (
    <>
      <Nav page="gallery" />
      <main className="container gallery-container">
        <header className="gallery-hero">
          <Link className="back-link" to="/">← back to portfolio</Link>
          <HeroTitle step={50} parts={["The ", { hl: "orange", text: "journey" }, " so far, one frame at a time."]} />
          <p className="header-meta reveal">Hackathon nights, posters, mentoring sessions and everything in between.</p>
          <div className="gallery-meta reveal">
            {([[photos.length, "photos"], [years.length, years.length === 1 ? "year" : "years"], [places.size, "places"]] as [number, string][]).map(([n, l]) => (
              <span className="gm-item" key={l}><strong>{n}</strong> {l}</span>
            ))}
          </div>
        </header>

        {photos.length > 0 && <SpinRing photos={photos} onOpen={(p) => { setTag("all"); setLb(photos.indexOf(p)) }} />}

        <div className="gallery-toolbar">
          <div className="filter-row" role="group" aria-label="Filter photos">
            {tags.map((t) => (
              <button key={t} className="filter-pill" type="button" aria-pressed={t === tag} onClick={() => setTag(t)}>
                {t === "all" ? "All" : t[0].toUpperCase() + t.slice(1)}
                <span className="count">{t === "all" ? photos.length : photos.filter((p) => p.tag === t).length}</span>
              </button>
            ))}
          </div>
          <div className="view-toggle" role="group" aria-label="Layout">
            <button className="filter-pill" aria-pressed={view === "timeline"} type="button" onClick={() => chooseView("timeline")}>Timeline</button>
            <button className="filter-pill" aria-pressed={view === "grid"} type="button" onClick={() => chooseView("grid")}>Grid</button>
          </div>
        </div>

        <div className={"gallery-" + view} key={view + tag}>
          {view === "grid" ? (
            <div className="g-masonry">{visible.map((p, i) => <Tile key={p.src} p={p} idx={i} onOpen={() => setLb(i)} />)}</div>
          ) : (
            byYear.map(([y, list]) => (
              <section className="g-year" key={y}>
                <div className="g-year-label"><span className="g-year-num">{y}</span><span className="g-year-count">{`${list.length} ${list.length === 1 ? "photo" : "photos"}`}</span></div>
                <div className="g-masonry">
                  {list.map((p) => { const i = running++; return <Tile key={p.src} p={p} idx={i} onOpen={() => setLb(i)} /> })}
                </div>
              </section>
            ))
          )}
        </div>
        {visible.length === 0 && <p className="gallery-empty">No photos with this tag yet.</p>}

        <Cta eyebrow="// next frame" title={<>Want to be in the</>} accent="next photo?" button="Let's build something" style={{ marginTop: 72 }} />
        <Footer tag="journey" page="gallery" />
      </main>
      <Lightbox list={visible} index={lb} onIndex={setLb} onClose={() => setLb(null)} />
    </>
  )
}
