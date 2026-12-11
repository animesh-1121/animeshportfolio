"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Reading Morph Card — one card with two faces.
 *
 * At rest it is a dark full-bleed picture with the title, a frosted pill and a row of stats. Hover, focus or tap it
 * and the same card turns light: the picture insets into a rounded frame that becomes a carousel, the title travels
 * under it and grows, the pill drops to a raised button, and the synopsis settles in last. Every layer moves between
 * two layouts on one spring; nothing is cross-faded except the synopsis.
 *
 * Built from the behaviour of @kedhareswer's "Reading Morph Card" on 21st.dev (MIT).
 */
export type MorphStat = { v: string; l: string }

export type ReadingMorphCardProps = {
  title: string
  /** The line under the title. */
  by: string
  /** One or more pictures; with two or more the open card becomes a carousel. */
  images?: string[]
  /** Custom artwork for the picture area, used instead of `images`. */
  media?: React.ReactNode
  synopsis: string
  /** Shown along the bottom; three fit best. */
  stats: MorphStat[]
  /** The pill / button. */
  action?: { label: string; href: string }
  /** Card height, any CSS length. */
  height?: string
  /** "horizontal": when open, the picture moves to the left half and the text sits beside it. */
  layout?: "vertical" | "horizontal"
  /** An image (e.g. a logo) shown in place of the title text; the title stays as its alt text. */
  logo?: string
  className?: string
}

export default function ReadingMorphCard({
  title,
  by,
  images = [],
  media,
  synopsis,
  stats,
  action,
  height = "440px",
  layout = "vertical",
  logo,
  className,
}: ReadingMorphCardProps) {
  const [open, setOpen] = React.useState(false)
  const [slide, setSlide] = React.useState(0)
  const root = React.useRef<HTMLElement>(null)
  const n = media ? 0 : images.length

  // Touch has no hover: a tap toggles the card, a tap outside closes it.
  React.useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  }, [open])

  const go = (d: number) => (e: React.MouseEvent) => {
    e.stopPropagation()
    setSlide((s) => (s + d + n) % n)
  }

  return (
    <article
      ref={root}
      className={cn("mc", layout === "horizontal" && "mc-h", open && "is-open", className)}
      style={{ height }}
      tabIndex={0}
      aria-label={`${title}, ${by}`}
      onPointerUp={(e) => {
        if (e.pointerType === "touch" && !(e.target as Element).closest("a, button")) setOpen((o) => !o)
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") (e.currentTarget as HTMLElement).blur()
        if (e.target !== e.currentTarget) return
        if (e.key === "ArrowRight" && n > 1) setSlide((s) => (s + 1) % n)
        if (e.key === "ArrowLeft" && n > 1) setSlide((s) => (s - 1 + n) % n)
      }}
    >
      <div className="mc-media">
        {media ?? <div className="mc-track" style={{ transform: `translateX(${-slide * 100}%)` }}>
          {images.map((src, i) => (
            <img key={src} src={src} alt="" loading="lazy" draggable={false} aria-hidden={i !== slide} />
          ))}
        </div>}
        <div className="mc-scrim" aria-hidden="true" />
        {n > 1 && (
          <>
            <button type="button" className="mc-nav mc-prev" aria-label="Previous picture" onClick={go(-1)}>
              <ChevronLeft size={16} />
            </button>
            <button type="button" className="mc-nav mc-next" aria-label="Next picture" onClick={go(1)}>
              <ChevronRight size={16} />
            </button>
            <div className="mc-dots" aria-hidden="true">
              {images.map((src, i) => (
                <i key={src} data-on={i === slide || undefined} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="mc-head">
        <h3 className="mc-title">{logo ? <img className="mc-logo" src={logo} alt={title} draggable={false} /> : title}</h3>
        <p className="mc-by">{by}</p>
        <p className="mc-syn">{synopsis}</p>
      </div>

      <dl className="mc-stats">
        {stats.map((s) => (
          <div key={s.l}>
            <dt>{s.v}</dt>
            <dd>{s.l}</dd>
          </div>
        ))}
      </dl>

      {action && (
        <a
          className="mc-pill"
          href={action.href}
          {...(/^https?:/.test(action.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          onClick={(e) => e.stopPropagation()}
        >
          {action.label}
        </a>
      )}
    </article>
  )
}
