import GlassFolder from "@/components/ui/glass-folder-cards"
import { certFolders } from "@/data/content"

/** Certifications as glass folders: hover to lean the glass, click to fan the certificates out. */
export function Certs() {
  return (
    <section id="certs">
      <div className="section-eyebrow"><span>certifications</span><span className="chip">learning log</span></div>
      <div className="gf-row">
        {certFolders.map((f, i) => (
          <GlassFolder
            key={f.label}
            label={f.label}
            meta={f.meta}
            art={f.art}
            seed={f.seed}
            tone={f.tone}
            files={f.files}
            action="none"
            labelPlacement={i === 1 ? "top-left" : "bottom-left"}
            width={268}
            appearDelay={i * 140}
          />
        ))}
      </div>
      <p className="gf-hint">Hover to lean · click to open · pick a file to see it on LinkedIn</p>
    </section>
  )
}
