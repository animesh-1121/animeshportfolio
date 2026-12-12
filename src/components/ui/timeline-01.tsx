import { useEffect, useRef, type CSSProperties, type ComponentType } from "react"
import { Calendar } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { TimelineArt, type TimelineGraphic } from "@/components/ui/timeline-graphics"

/**
 * Timeline 01 (shadcnui-blocks, MIT): a vertical timeline with dotted markers for a career history, with dates and
 * tags. Adapted to take its entries as props, with a per-entry icon and accent colour, a small illustration on each
 * entry, and a line that fills in as you scroll.
 */
export type TimelineItem = {
  title: string
  company: string
  period: string
  description: string
  technologies: string[]
  icon: ComponentType<{ className?: string }>
  /** Optional company logo, shown in place of the icon. */
  logo?: string
  accent: string
  graphic: TimelineGraphic
}

export default function Timeline({ experiences }: { experiences: TimelineItem[] }) {
  const root = useRef<HTMLDivElement>(null)
  const fill = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    // reveal each entry as it arrives
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target) } }),
      { threshold: 0.25, rootMargin: "0px 0px -60px 0px" },
    )
    el.querySelectorAll(".tl-item").forEach((n) => io.observe(n))
    // the line fills down to the middle of the screen
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const p = Math.min(1, Math.max(0, (innerHeight * 0.55 - r.top) / r.height))
        if (fill.current) fill.current.style.transform = `scaleY(${p})`
      })
    }
    addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => { io.disconnect(); removeEventListener("scroll", onScroll); cancelAnimationFrame(raf) }
  }, [])

  return (
    <div className="relative ml-3" ref={root}>
      {/* Timeline line, and its scroll-linked fill */}
      <div className="absolute top-4 bottom-0 left-0 border-l-2 border-border" />
      <div ref={fill} className="tl-fill absolute top-4 bottom-0 -left-px w-[2px] origin-top" />

      {experiences.map(({ company, description, period, technologies, title, icon: Icon, logo, accent, graphic }) => (
        <div className="tl-item relative pb-12 pl-8 last:pb-0" key={company} style={{ "--tl-accent": accent } as CSSProperties}>
          {/* Timeline dot */}
          <div className="tl-dot absolute top-3 left-px h-3 w-3 -translate-x-1/2 rounded-full border-2 border-foreground bg-background ring-8 ring-background" />

          {/* Content */}
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-3">
                <div className="flex items-center gap-2.5">
                  {logo ? (
                    <img className="tl-logo h-9 w-9 shrink-0 rounded-full object-contain" src={logo} alt={`${company} logo`} width={36} height={36} loading="lazy" />
                  ) : (
                    <div className="tl-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full">
                      <Icon className="h-[18px] w-[18px]" />
                    </div>
                  )}
                  <span className="text-base font-medium">{company}</span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold tracking-[-0.02em]">{title}</h3>
                  <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>{period}</span>
                  </div>
                </div>
              </div>
              <div className="tl-art-wrap shrink-0">
                <TimelineArt kind={graphic} />
              </div>
            </div>
            <p className="text-sm text-pretty text-muted-foreground sm:text-base">{description}</p>
            <div className="flex flex-wrap gap-2">
              {technologies.map((tech) => (
                <Badge className="rounded-full" key={tech} variant="secondary">{tech}</Badge>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
