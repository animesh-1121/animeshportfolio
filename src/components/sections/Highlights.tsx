import { useEffect, useRef, useState } from "react"
import { CountUp } from "@/components/site/CountUp"
import { techRowA, techRowB } from "@/data/content"

function Stats() {
  const ref = useRef<HTMLDivElement>(null)
  const [run, setRun] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setRun(true); io.disconnect() }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const stats: { to: number; dec?: number; suffix?: string; label: string }[] = [
    { to: 4, suffix: "×", label: "hackathon podiums" },
    { to: 8.82, dec: 2, label: "CGPA / 10" },
    { to: 100, suffix: "K+", label: "YouTube subs grown with AI" },
    { to: 300, suffix: "K+", label: "IG views in 7 days" },
  ]
  return (
    <div className="stats-band reveal" id="stats" ref={ref}>
      {stats.map((s) => (
        <div className="stat" key={s.label}>
          <div className="stat-num"><CountUp to={s.to} decimals={s.dec} run={run} />{s.suffix && <span className="suffix">{s.suffix}</span>}</div>
          <div className="stat-label">{s.label}</div>
        </div>
      ))}
    </div>
  )
}

function Marquee({ items, label }: { items: [string, string][]; label?: string }) {
  // The list is rendered twice so the CSS loop is seamless.
  return (
    <div className="marquee" aria-label={label} aria-hidden={label ? undefined : true}>
      <div className="marquee-track">
        {[0, 1].map((copy) =>
          items.map(([name, color]) => (
            <span className="tech-pill" key={`${copy}-${name}`} aria-hidden={copy ? true : undefined}>
              <i style={{ background: color }} />{name}
            </span>
          )),
        )}
      </div>
    </div>
  )
}

export function Highlights() {
  return (
    <section aria-label="Highlights">
      <Stats />
      <Marquee items={techRowA} label="Tech stack" />
      <Marquee items={techRowB} />
    </section>
  )
}
