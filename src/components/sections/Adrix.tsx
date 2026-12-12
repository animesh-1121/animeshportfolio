import ReadingMorphCard from "@/components/ui/reading-morph-card"
import { EMAIL } from "@/data/content"

/** The card's artwork: just the Adrix logo on a dark gradient. */
function AdrixCover() {
  return (
    <div className="axh-cover" aria-hidden="true">
      <img src="/assets/adrix-logo.webp" alt="" draggable={false} />
    </div>
  )
}

/**
 * Adrix as one wide Reading Morph Card. At rest: the logo on a dark gradient with the results. Open (hover, focus or
 * tap): the artwork moves to the left half and the agency's story sits on the right.
 */
export function Adrix() {
  return (
    <section id="adrix" aria-label="Adrix agency">
      <div className="section-eyebrow"><span>my agency</span><span className="chip">founder</span></div>
      <div className="reveal">
        <ReadingMorphCard
          layout="horizontal"
          media={<AdrixCover />}
          title="AI content & ads studio"
          by="Adrix · founded by Animesh Tajne · team of 7–8"
          synopsis="An agency I founded and lead with a team of 7–8. We build websites, custom software and AI ads for clients in solar, travel, real estate and local businesses, in Nagpur and across India."
          stats={[
            { v: "1K+", l: "IG followers in 3 days" },
            { v: "50K+", l: "subs per YouTube channel" },
            { v: "900+", l: "course-site users" },
          ]}
          action={{ label: "Visit Adrix ↗", href: "https://adrix-web.vercel.app/" }}
          height="var(--mc-h-height)"
        />
        <p className="axh-hint">Hover or tap the card · <a href={`mailto:${EMAIL}?subject=Project%20with%20Adrix`}>Start a project with Adrix</a></p>
      </div>
    </section>
  )
}
