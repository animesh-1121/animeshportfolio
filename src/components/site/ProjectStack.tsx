import { useEffect, useRef, useState, type CSSProperties } from "react"
import { ArrowUpRight, Globe } from "lucide-react"
import { NotchedProjectCard } from "@/components/ui/notched-project-card"
import { prefersReducedMotion } from "@/hooks/use-reduced-motion"
import type { Project } from "@/data/content"

/** GitHub mark (lucide no longer ships brand icons). */
function Github({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

const ext = { target: "_blank", rel: "noopener noreferrer" } as const

/**
 * One notched project card. With both a live demo and a repo, the card's arrow opens a small menu offering both;
 * with one link it goes straight there in a new tab.
 */
function ProjectCard({ p }: { p: Project }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const both = Boolean(p.live && p.repo)

  useEffect(() => {
    ref.current?.querySelectorAll<HTMLAnchorElement>(".npc").forEach((a) => { a.target = "_blank"; a.rel = "noopener noreferrer" })
  }, [])
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return
      if (e instanceof PointerEvent && ref.current?.contains(e.target as Node)) return
      setOpen(false)
    }
    addEventListener("pointerdown", close)
    addEventListener("keydown", close)
    return () => { removeEventListener("pointerdown", close); removeEventListener("keydown", close) }
  }, [open])

  return (
    <div
      ref={ref}
      className={"ps-cover" + (open ? " is-open" : "")}
      onClickCapture={(e) => {
        if (!both || (e.target as Element).closest(".ps-menu")) return
        e.preventDefault()
        setOpen((o) => !o)
      }}
    >
      <NotchedProjectCard
        href={p.live ?? p.repo ?? "#"}
        title={p.name}
        description={p.desc}
        image={p.image}
        badge={p.badge}
        tags={p.stack}
        surface="var(--bg)"
        monochrome
        accent="#2B59FF"
        accentForeground="#FFFFFF"
        className="npc"
      />
      {both && (
        <div className="ps-menu" role="menu" aria-label={`Open ${p.name}`}>
          <a role="menuitem" href={p.live} {...ext}><Globe size={15} /> Live demo <ArrowUpRight size={14} /></a>
          <a role="menuitem" href={p.repo} {...ext}><Github size={15} /> GitHub <ArrowUpRight size={14} /></a>
        </div>
      )}
    </div>
  )
}

/** Cards per row at the current width: 3 on desktop, 2 on tablets, 1 on phones. */
function useColumns() {
  const get = () => (typeof window === "undefined" ? 3 : innerWidth > 860 ? 3 : innerWidth > 560 ? 2 : 1)
  const [cols, setCols] = useState(get)
  useEffect(() => {
    const on = () => setCols(get())
    addEventListener("resize", on)
    return () => removeEventListener("resize", on)
  }, [])
  return cols
}

/**
 * Projects in rows of notched cards. Each row sticks near the top as you scroll and the next row slides over it,
 * leaving a sliver of the rows beneath; a covered row sinks back slightly.
 */
export function ProjectStack({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const cols = useColumns()
  const rows: Project[][] = []
  for (let i = 0; i < projects.length; i += cols) rows.push(projects.slice(i, i + cols))

  useEffect(() => {
    const list = ref.current
    if (!list) return
    const items = [...list.querySelectorAll<HTMLElement>(".ps-row")]
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target) }
    }), { threshold: 0.15 })
    items.forEach((el) => io.observe(el))
    if (prefersReducedMotion()) { items.forEach((el) => el.classList.add("in")); return () => io.disconnect() }

    let ticking = false
    const update = () => {
      ticking = false
      items.forEach((el, i) => {
        const inner = el.firstElementChild as HTMLElement
        const next = items[i + 1]
        if (!next) { inner.style.transform = ""; inner.style.filter = ""; return }
        const a = el.getBoundingClientRect()
        const b = next.getBoundingClientRect()
        const p = Math.min(1, Math.max(0, (a.bottom - b.top) / a.height))
        inner.style.transform = p ? `scale(${1 - p * 0.06})` : ""
        inner.style.filter = p ? `brightness(${1 - p * 0.3})` : ""
      })
    }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update) } }
    addEventListener("scroll", onScroll, { passive: true })
    addEventListener("resize", onScroll)
    update()
    return () => { io.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll) }
  }, [projects, cols])

  return (
    <ol className="ps" ref={ref} style={{ "--cols": cols } as CSSProperties}>
      {rows.map((row, r) => (
        <li className="ps-row" key={row.map((p) => p.name).join("|")} style={{ "--i": r } as CSSProperties}>
          <div className="ps-row-inner">
            {row.map((p, c) => (
              <div className="ps-cell" key={p.name} style={{ "--d": `${c * 110}ms` } as CSSProperties}>
                <ProjectCard p={p} />
              </div>
            ))}
          </div>
        </li>
      ))}
    </ol>
  )
}
