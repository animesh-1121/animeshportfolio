import type { CSSProperties } from "react"
import { Calendar } from "lucide-react"
import { TimelineArt } from "@/components/ui/timeline-graphics"
import { leadership } from "@/data/content"

/** Campus leadership, the hackathon event and volunteering, as three cards beside the work timeline. */
export function Leadership() {
  return (
    <section id="leadership">
      <div className="section-eyebrow"><span>leadership &amp; community</span><span className="chip">campus · events · volunteering</span></div>
      <div className="ld-grid reveal-stagger">
        {leadership.map(({ org, role, kind, period, icon: Icon, logo, accent, graphic, description, tags }) => (
          <article className="ld-card" key={org} style={{ "--tl-accent": accent } as CSSProperties}>
            <div className="ld-top">
              <span className="ld-kind"><Icon size={14} /> {kind}</span>
              <TimelineArt kind={graphic} />
            </div>
            <div className="ld-head">
              {logo && <img className="ld-logo" src={logo} alt={`${org} logo`} width={44} height={44} loading="lazy" />}
              <div>
                <h3>{role}</h3>
                <p className="ld-org">{org}</p>
              </div>
            </div>
            <p className="ld-period"><Calendar size={13} /> {period}</p>
            <p className="ld-desc">{description}</p>
            <ul className="ld-tags">{tags.map((t) => <li key={t}>{t}</li>)}</ul>
          </article>
        ))}
      </div>
    </section>
  )
}
