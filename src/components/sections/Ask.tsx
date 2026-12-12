import { useEffect, useRef, useState } from "react"
import { askPlan } from "@/data/content"
import { prefersReducedMotion } from "@/hooks/use-reduced-motion"
import {
  BranchingReasoningChatInput,
  type BranchingReasoningStatus,
  type ReasoningBranch,
} from "@/components/ui/branching-reasoning-chat-input"

const PILLS = ["What do you build?", "Ever won anything?", "What's your stack?", "Tell me about Adrix", "Are you open to roles?"]
type State = { status: BranchingReasoningStatus; prompt: string; value: string; branches: ReasoningBranch[]; answer: string }
const idle: State = { status: "idle", prompt: "", value: "", branches: [], answer: "" }

/**
 * Ask me anything, as a branching-reasoning chat: three angles on the question are scored, the best is picked,
 * then the answer streams in. Answers come from local rules (askPlan) and render as text, never as HTML.
 * The first question plays on its own the first time the card scrolls into view.
 */
export function Ask() {
  const [s, setS] = useState<State>(idle)
  const timers = useRef<number[]>([])
  const card = useRef<HTMLDivElement>(null)
  const played = useRef(false)

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clear, [])

  const ask = (raw: string) => {
    const prompt = raw.trim().slice(0, 200)
    if (!prompt) return
    clear()
    played.current = true
    const { branches, best, answer } = askPlan(prompt)
    const chosen = branches.map((b) => ({ ...b, chosen: b.id === best }))
    if (prefersReducedMotion()) return setS({ status: "done", prompt, value: "", branches: chosen, answer })

    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
    setS({ status: "branching", prompt, value: "", branches: [], answer: "" })
    at(350, () => setS((p) => ({ ...p, branches: branches.map((b) => ({ ...b, score: 0 })) })))
    for (let i = 0; i <= 10; i++) at(700 + i * 150, () =>
      setS((p) => ({ ...p, branches: branches.map((b) => ({ ...b, score: Math.round((b.score * i) / 10) })) })))
    at(2400, () => setS((p) => ({ ...p, status: "choosing", branches: chosen })))
    const steps = 24
    for (let i = 1; i <= steps; i++) at(2800 + (i - 1) * 70, () =>
      setS((p) => ({ ...p, status: "answering", answer: answer.slice(0, Math.ceil((answer.length * i) / steps)) })))
    at(2800 + steps * 70, () => setS((p) => ({ ...p, status: "done", answer })))
  }

  const stop = () => {
    clear()
    setS((p) => ({ ...p, status: "done", answer: p.answer || "Stopped before an answer was ready." }))
  }

  // play the first question once, when the card comes into view
  useEffect(() => {
    const el = card.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !played.current) { ask(PILLS[0]); io.disconnect() }
    }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const busy = s.status === "branching" || s.status === "choosing" || s.status === "answering"
  return (
    <section id="ask">
      <div className="section-eyebrow"><span>ask me anything</span><span className="chip">branching chat</span></div>
      <div className="ask-pills reveal">
        {PILLS.map((q) => (
          <button key={q} className="chat-prompt-pill" type="button" disabled={busy} onClick={() => ask(q)}>{q}</button>
        ))}
      </div>
      <div className="ask-stage reveal" ref={card}>
        <BranchingReasoningChatInput
          status={s.status}
          prompt={s.prompt}
          branches={s.branches}
          answer={s.answer}
          value={s.value}
          onValueChange={(value) => setS((p) => ({ ...p, value }))}
          onSubmit={ask}
          onStop={stop}
          placeholder="Ask about Adrix, hackathons, my stack…"
        />
      </div>
      <p className="ask-note">Answers come from my portfolio · scores are illustrative</p>
    </section>
  )
}
