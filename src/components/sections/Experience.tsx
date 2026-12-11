import Timeline from "@/components/ui/timeline-01"
import { experience } from "@/data/content"

export function Experience() {
  return (
    <section id="experience">
      <div className="section-eyebrow"><span>experience</span><span className="chip">professional</span></div>
      <div className="tl-card">
        <Timeline experiences={experience} />
      </div>
    </section>
  )
}
