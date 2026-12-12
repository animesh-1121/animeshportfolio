import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { HeroTitle } from "@/components/site/HeroTitle"
import { Nav } from "@/components/site/Nav"
import { Cta } from "@/components/site/Cta"
import { Footer } from "@/components/site/Footer"
import { gallery as raw, type Photo } from "@/data/content"
import { useReveal } from "@/hooks/use-reveal"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
type P = Photo & { d: Date }

const fmtDate = (p: P) => {
  if (isNaN(+p.d) || p.date.length === 4) return p.date
  return p.date.length === 7 ? `${MONTHS[p.d.getMonth()]} ${p.d.getFullYear()}` : `${p.d.getDate()} ${MONTHS[p.d.getMonth()]} ${p.d.getFullYear()}`
}

/**
 * A masonry block whose tiles fade in together when the block scrolls into view. (Watching each tile on its own
 * was unreliable inside CSS columns: some tiles never reported as visible and stayed hidden.)
 */
function Masonry({ children }: { children: React.ReactNode }) {
  // Reveal state lives on the container (React-owned), not on each tile's class,
  // so re-renders of a tile (e.g. when its image loads) can't hide it again.
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const show = () => setShown(true)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { show(); io.disconnect() } }, { threshold: 0 })
    io.observe(el)
    const fallback = setTimeout(show, 1500)
    return () => { io.disconnect(); clearTimeout(fallback) }
  }, [])
  return <div className={"g-masonry" + (shown ? " shown" : "")} ref={ref}>{children}</div>
}

function Tile({ p, idx, onOpen }: { p: P; idx: number; onOpen: () => void }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <button type="button" className={"g-tile" + (p.featured ? " featured" : "") + (loaded ? " loaded" : "")} aria-label={`Open photo: ${p.title}`} style={{ transitionDelay: `${(idx % 6) * 60}ms` }} onClick={onOpen}>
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
            <Masonry>{visible.map((p, i) => <Tile key={p.src} p={p} idx={i} onOpen={() => setLb(i)} />)}</Masonry>
          ) : (
            byYear.map(([y, list]) => (
              <section className="g-year" key={y}>
                <div className="g-year-label"><span className="g-year-num">{y}</span><span className="g-year-count">{`${list.length} ${list.length === 1 ? "photo" : "photos"}`}</span></div>
                <Masonry>
                  {list.map((p) => { const i = running++; return <Tile key={p.src} p={p} idx={i} onOpen={() => setLb(i)} /> })}
                </Masonry>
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
