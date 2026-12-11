/**
 * Small animated illustrations for the experience timeline, one per role. Pure SVG, coloured with currentColor and
 * a per-item --tl-accent. They animate once the item is in view (the parent gets `.in`) and sit still under
 * prefers-reduced-motion.
 */
export type TimelineGraphic = "growth" | "broadcast" | "prompt" | "circuit" | "camera" | "ring"

export function TimelineArt({ kind }: { kind: TimelineGraphic }) {
  return (
    <svg className={`tl-art tl-art-${kind}`} viewBox="0 0 120 84" aria-hidden="true" fill="none">
      <rect x="0.5" y="0.5" width="119" height="83" rx="14" className="tl-art-bg" />
      {kind === "growth" && (
        <g>
          {[18, 30, 24, 42, 52].map((h, i) => (
            <rect key={i} className="tl-bar" style={{ animationDelay: `${i * 90}ms` }} x={18 + i * 18} y={70 - h} width="11" height={h} rx="3" />
          ))}
          <path className="tl-trend" d="M20 50 L41 40 L59 44 L77 26 L98 14" pathLength={1} />
          <circle className="tl-tip" cx="98" cy="14" r="3.5" />
        </g>
      )}
      {kind === "broadcast" && (
        <g>
          {[14, 24, 34].map((r, i) => (
            <circle key={r} className="tl-wave" style={{ animationDelay: `${i * 0.5}s` }} cx="60" cy="44" r={r} />
          ))}
          <circle cx="60" cy="44" r="7" className="tl-core" />
          <path d="M57 41 l7 3 -7 3z" className="tl-core-ink" />
        </g>
      )}
      {kind === "prompt" && (
        <g>
          <rect x="14" y="14" width="92" height="56" rx="8" className="tl-win" />
          <circle cx="23" cy="22" r="2" className="tl-wdot" /><circle cx="30" cy="22" r="2" className="tl-wdot" /><circle cx="37" cy="22" r="2" className="tl-wdot" />
          {[34, 44, 54].map((y, i) => (
            <rect key={y} className="tl-line" style={{ animationDelay: `${i * 0.35}s` }} x="22" y={y} width={[58, 44, 30][i]} height="4" rx="2" />
          ))}
          <rect x="56" y="53" width="3" height="7" className="tl-caret" />
        </g>
      )}
      {kind === "circuit" && (
        <g>
          <path className="tl-wire" d="M18 60 H44 V30 H76 V58 H102" pathLength={1} />
          {[[44, 30], [76, 30], [76, 58]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3" className="tl-node" />
          ))}
          {[30, 60, 90].map((x, i) => (
            <g key={x} className="tl-led" style={{ animationDelay: `${i * 0.4}s` }}>
              <circle cx={x} cy="18" r="5" />
            </g>
          ))}
        </g>
      )}
      {kind === "camera" && (
        <g>
          <path className="tl-bracket" d="M24 22 v-6 h10 M96 22 v-6 h-10 M24 62 v6 h10 M96 62 v6 h-10" />
          <circle cx="60" cy="42" r="15" className="tl-lens" />
          <circle cx="60" cy="42" r="7" className="tl-lens-in" />
          <circle cx="92" cy="28" r="3.5" className="tl-rec" />
        </g>
      )}
      {kind === "ring" && (
        <g>
          <circle cx="42" cy="42" r="22" className="tl-ring-bg" />
          <circle cx="42" cy="42" r="22" className="tl-ring" pathLength={1} transform="rotate(-90 42 42)" />
          <text x="42" y="46" textAnchor="middle" className="tl-ring-text">8.82</text>
          <path d="M78 34 l14 -6 14 6 -14 6z" className="tl-cap" />
          <path d="M84 37 v8 c5 4 11 4 16 0 v-8" className="tl-cap-line" />
        </g>
      )}
    </svg>
  )
}
