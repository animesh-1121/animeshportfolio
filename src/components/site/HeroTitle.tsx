import { useEffect, useRef, type ReactNode } from "react"

export type TitlePart = string | { hl: "blue" | "orange" | "pink"; text: string }

/**
 * A headline that reveals word by word. Highlight chips animate as one unit, and punctuation right after a chip
 * is glued to it so it never wraps onto a line of its own.
 */
export function HeroTitle({ parts, step = 45, id }: { parts: TitlePart[]; step?: number; id?: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => ref.current?.classList.add("play")))
    return () => cancelAnimationFrame(raf)
  }, [])

  const out: ReactNode[] = []
  let i = 0
  parts.forEach((part, pi) => {
    if (typeof part !== "string") {
      const delay = `${i++ * step}ms`
      // glue leading punctuation from the next text part
      const next = parts[pi + 1]
      const lead = typeof next === "string" ? next.match(/^[,.;:!?]+/)?.[0] : undefined
      out.push(
        <span className="w" key={`h${pi}`}>
          <span className={`hl hl-${part.hl}`} style={{ display: "inline-block", transitionDelay: delay }}>{part.text}</span>
          {lead && <span style={{ transitionDelay: delay }}>{lead}</span>}
        </span>,
      )
      return
    }
    const prev = parts[pi - 1]
    let text = part
    if (prev && typeof prev !== "string") text = text.replace(/^[,.;:!?]+/, "")
    text.split(/(\s+)/).forEach((w, wi) => {
      if (!w) return
      if (/^\s+$/.test(w)) { out.push(" "); return }
      out.push(
        <span className="w" key={`t${pi}-${wi}`}>
          <span style={{ transitionDelay: `${i++ * step}ms` }}>{w}</span>
        </span>,
      )
    })
  })
  return <h1 className="hero-title" id={id} ref={ref}>{out}</h1>
}
