import { useEffect, useRef, useState } from "react"
import { GraduationCap } from "lucide-react"
import { CountUp } from "@/components/site/CountUp"
import { education as e } from "@/data/content"

/** Education card: the degree, and a CGPA ring that fills when it scrolls into view. */
export function Education() {
  const ref = useRef<HTMLDivElement>(null)
  const [run, setRun] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { setRun(true); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const C = 2 * Math.PI * 52
  return (
    <section id="education">
      <div className="section-eyebrow"><span>education</span><span className="chip">{e.period}</span></div>
      <div className="edu-card reveal" ref={ref}>
        <div className="edu-ring" aria-label={`CGPA ${e.cgpa} out of 10`}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="52" className="edu-track" />
            <circle cx="60" cy="60" r="52" className="edu-fill" strokeDasharray={C} strokeDashoffset={run ? C * (1 - e.cgpa / 10) : C} />
          </svg>
          <span className="edu-num"><CountUp to={e.cgpa} decimals={2} run={run} /><small>/ 10 CGPA</small></span>
        </div>
        <div className="edu-info">
          <span className="edu-kicker"><GraduationCap size={15} /> {e.place} · {e.period}</span>
          <h3>{e.school}</h3>
          <p className="edu-degree">{e.degree}</p>
          <p className="edu-minor">{e.minor}</p>
          <ul className="edu-tags">{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
        </div>
      </div>
    </section>
  )
}
