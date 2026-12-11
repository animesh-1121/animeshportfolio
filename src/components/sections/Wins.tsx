import { wins } from "@/data/content"

export function Wins() {
  return (
    <section id="wins">
      <div className="section-eyebrow"><span>hackathons</span><span className="chip">4 podiums · 10+ finals</span></div>
      <div className="wins-list reveal-stagger">
        {wins.map((w) => (
          <div className={"win-card" + (w.wide ? " win-wide" : "")} key={w.title}>
            <div className={"win-rank" + (w.gold ? " gold" : "")}>{w.rank}</div>
            <div className="win-body">
              <div className="win-title">{w.title}</div>
              <div className="win-meta">{w.meta}</div>
              <div className="win-tags">{w.tags.map((t) => <span key={t}>{t}</span>)}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
