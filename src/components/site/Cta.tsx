import { useEffect, useRef, type ReactNode } from "react"
import { hasFinePointer, prefersReducedMotion } from "@/hooks/use-reduced-motion"
import { EMAIL } from "@/data/content"

/** Closing call to action with a magnetic button that leans toward the pointer. */
export function Cta({ eyebrow, title, accent, button, style }: { eyebrow: string; title: ReactNode; accent: ReactNode; button: string; style?: React.CSSProperties }) {
  const mag = useRef<HTMLAnchorElement>(null)
  const zone = useRef<HTMLElement>(null)
  useEffect(() => {
    const m = mag.current, z = zone.current
    if (!m || !z || prefersReducedMotion() || !hasFinePointer()) return
    const move = (e: PointerEvent) => {
      const r = m.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      m.style.transform = Math.hypot(dx, dy) < 160 ? `translate(${dx * 0.25}px, ${dy * 0.3}px)` : ""
    }
    const leave = () => { m.style.transform = "" }
    z.addEventListener("pointermove", move)
    z.addEventListener("pointerleave", leave)
    return () => { z.removeEventListener("pointermove", move); z.removeEventListener("pointerleave", leave) }
  }, [])
  return (
    <section className="cta-block reveal" aria-label="Contact" ref={zone} style={style}>
      <div className="cta-eyebrow">{eyebrow}</div>
      <h2 className="cta-title">{title}<br /><span>{accent}</span></h2>
      <a className="magnetic" ref={mag} href={`mailto:${EMAIL}`}>{button} <span aria-hidden="true">→</span></a>
    </section>
  )
}
