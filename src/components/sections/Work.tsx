import { useState } from "react"
import { ProjectStack } from "@/components/site/ProjectStack"
import { filters, projects, type Filter } from "@/data/content"

/** All projects as rows of Notched Project Cards that stack on scroll, narrowed by the filter pills. */
export function Work() {
  const [filter, setFilter] = useState<Filter>("all")
  const count = (f: Filter) => (f === "all" ? projects.length : projects.filter((p) => p.tags.includes(f)).length)
  const shown = projects.filter((p) => filter === "all" || p.tags.includes(filter))
  return (
    <section id="work">
      <div className="section-eyebrow"><span>selected work</span><span className="chip">{shown.length} of {projects.length}</span></div>
      <div className="filter-row" role="group" aria-label="Filter projects">
        {filters.map((f) => (
          <button key={f.id} className="filter-pill" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} type="button">
            {f.label}<span className="count">{count(f.id)}</span>
          </button>
        ))}
      </div>
      <ProjectStack projects={shown} />
    </section>
  )
}
