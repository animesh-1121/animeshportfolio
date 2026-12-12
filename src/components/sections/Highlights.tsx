import { useEffect, useRef, useState } from "react"
import { CountUp } from "@/components/site/CountUp"
import { stackGroups } from "@/data/content"
import { StackBento } from "@/components/ui/stack-bento"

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
    { to: 50, suffix: "K+", label: "subs per YouTube channel, 2 monetised" },
    { to: 700, suffix: "K+", label: "Instagram views for PNX" },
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

export function Highlights() {
  return (
    <section aria-label="Highlights">
      <Stats />
      <StackBento groups={stackGroups} label="what I build with" />
    </section>
  )
}
