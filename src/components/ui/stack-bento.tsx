import { useEffect, useRef } from "react"
import type { StackGroup } from "@/data/content"

/**
 * StackBento: the tech stack as four soft-tinted cards (title, one line, tool chips). Wide cards span two of three
 * columns, so the rows read wide/narrow then narrow/wide. Cards rise in one after another on first view.
 */
export function StackBento({ groups, label = "stack" }: { groups: StackGroup[]; label?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add("in"); io.disconnect() }
    }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div className="sb" ref={ref}>
      <div className="sb-eyebrow">{label}</div>
      <div className="sb-grid">
        {groups.map((g, i) => (
          <article key={g.title} className={`sb-card${g.wide ? " sb-wide" : ""}`} style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
            <h3>{g.title}</h3>
            <p>{g.desc}</p>
            <ul className="sb-tools">{g.tools.map((t) => <li key={t}>{t}</li>)}</ul>
          </article>
        ))}
      </div>
    </div>
  )
}
