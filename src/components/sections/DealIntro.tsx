import { CardDeal, type DealCard } from "@/components/ui/card-deal"

const ITEMS = [
  { kicker: "01 / Founder", title: "Adrix", line: "An AI agency I founded: websites, custom software and AI ads. Two monetised YouTube channels at 50K+ subscribers each, and 1,000 Instagram followers in three days for a client." },
  { kicker: "02 / Engineer", title: "AI systems", line: "Multi-agent LLMs, vision-language models and real-time AI pipelines in FastAPI." },
  { kicker: "03 / Both sides", title: "Code × Campaigns", line: "I build the AI, then I make people care about it. An engineer who thinks like a marketer." },
  { kicker: "04 / Proof", title: "4× podium", line: "3 hackathon wins and a 2nd runner-up finish, from 10+ hackathon finals." },
]

const CARDS: DealCard[] = ITEMS.map((c) => ({
  label: `${c.title}: ${c.line}`,
  content: (
    // The card is the container, so cqw measures the whole card. Coloured through the --deal-* variables, so the
    // copy filled with the light gets white type on blue.
    <div className="h-full w-full bg-[var(--deal-bg,#fff)] text-[var(--deal-ink,#0a0a0b)] [container-type:size]">
      <div className="flex h-full flex-col justify-between p-[6cqw]">
        <div className="flex items-start justify-between gap-4">
          <span className="font-display text-[8.4cqw] leading-none font-bold tracking-[-0.04em]">{c.title}</span>
          <span className="font-mono text-[2.6cqw] tracking-[0.08em] text-[var(--deal-mute,#6e6e73)] uppercase">{c.kicker}</span>
        </div>
        <span className="max-w-[72%] text-[3.7cqw] leading-[1.32] text-[var(--deal-mute,#6e6e73)]">{c.line}</span>
      </div>
    </div>
  ),
}))

/** The opening screen: a night band where four cards are dealt into a grid as you scroll. */
export function DealIntro() {
  return (
    <CardDeal cards={CARDS} tint="#2b59ff" curl={100} className="deal -mx-5 -mt-6">
      {/* Night band: a blue bloom rises from below as the cards land, and the foot fades into the page. */}
      <div className="absolute inset-0 bg-[#040a26]" />
      <div
        className="absolute inset-x-[-20%] bottom-0 h-[110svh]"
        style={{ opacity: "calc(0.08 + var(--form) * 0.92)", translate: "0 calc((1 - var(--form)) * 18svh)" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(55%_62%_at_50%_100%,#dfe7ff_0%,#7d9bff_16%,#2f63ff_32%,#2b59ff_46%,#0a2a9e_64%,#071547_82%,transparent_96%)]" />
      </div>
      <div
        className="absolute inset-x-0 bottom-0 h-[24svh] bg-[linear-gradient(180deg,rgba(248,248,245,0)_0%,rgba(248,248,245,0.1)_25%,rgba(248,248,245,0.4)_55%,rgba(248,248,245,0.85)_82%,#f8f8f5_100%)]"
        style={{ opacity: "clamp(0, (var(--form) - 0.6) * 2.5, 1)" }}
      />
      {/* The opening line: rises in on load, then lifts, blurs and fades as the first card comes up. */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 pb-[6svh] text-center text-white">
        <div
          className="deal-rise"
          style={{
            opacity: "clamp(0, 1 - (var(--p) - 0.01) * 11, 1)",
            translate: "0 calc(clamp(0, var(--p) - 0.01, 0.1) * -60svh)",
            filter: "blur(calc(clamp(0, var(--p) - 0.01, 0.1) * 60px))",
          }}
        >
          <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-white/60 uppercase">Animesh Tajne · Nagpur, India</p>
          <h2 className="font-display text-[clamp(2.4rem,6.4vw,4.9rem)] leading-[1.0] font-bold tracking-[-0.045em] text-balance">
            <span className="block">Founder. Engineer.</span>
            <span className="block text-white/55">Scroll to deal the cards.</span>
          </h2>
          <p className="mx-auto mt-8 flex items-center justify-center gap-2 font-mono text-[11px] tracking-[0.18em] text-white/45 uppercase">
            <span className="deal-scroll-cue" aria-hidden="true" /> scroll
          </p>
        </div>
      </div>
    </CardDeal>
  )
}
