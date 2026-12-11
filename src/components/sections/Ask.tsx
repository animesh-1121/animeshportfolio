import { useEffect, useRef, useState, type FormEvent } from "react"
import { answerFor, chatKnowledge } from "@/data/content"
import { prefersReducedMotion } from "@/hooks/use-reduced-motion"

type Msg = { id: number; q: string; a: string | null }
const PILLS: [string, string][] = [
  ["What do you build?", "What do you build?"], ["Ever won anything?", "Ever won anything?"],
  ["Where are you based?", "Where are you based?"], ["What is your stack?", "What's your stack?"],
  ["Tell me about Adrix", "Tell me about Adrix"],
]

/** A canned chat: answers come from local rules, rendered as text (never as HTML). */
export function Ask() {
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, q: "What do you build?", a: chatKnowledge["what do you build?"] }])
  const [input, setInput] = useState("")
  const stream = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)
  useEffect(() => { if (stream.current) stream.current.scrollTop = stream.current.scrollHeight }, [msgs])

  const ask = (q: string) => {
    const id = nextId.current++
    setMsgs((m) => [...m, { id, q, a: null }])
    setTimeout(() => setMsgs((m) => m.map((x) => (x.id === id ? { ...x, a: answerFor(q) } : x))), prefersReducedMotion() ? 0 : 700)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = input.trim()
    if (!v) return
    ask(v.slice(0, 200))
    setInput("")
  }
  return (
    <section id="ask">
      <div className="section-eyebrow"><span>ask me anything</span><span className="chip">chat preview</span></div>
      <div className="qa-card reveal">
        <div className="qa-header">
          <div className="qa-profile-tag">
            <div className="qa-avatar">AT</div>
            <div>
              <div className="qa-title">Animesh Tajne</div>
              <div className="qa-live-status"><span style={{ display: "inline-block", width: 6, height: 6, background: "#10B981", borderRadius: "50%" }} />Online &amp; responsive</div>
            </div>
          </div>
          <span style={{ fontSize: 11.5, color: "var(--text-muted)", fontFamily: "var(--mono)" }}>v2.6 conversational</span>
        </div>
        <div className="qa-pills-row">
          {PILLS.map(([q, l]) => <button key={q} className="chat-prompt-pill" type="button" onClick={() => ask(q)}>{l}</button>)}
        </div>
        <div className="qa-messages" ref={stream} aria-live="polite">
          {msgs.map((m) => (
            <div className="qa-row" key={m.id}>
              <div className="msg-user">{m.q}</div>
              <div className="msg-bot-wrap">
                <div className="msg-bot-avatar">AT</div>
                {m.a == null
                  ? <div className="msg-bot" style={{ padding: 0 }}><span className="typing"><i /><i /><i /></span></div>
                  : <div className="msg-bot">{m.a}</div>}
              </div>
            </div>
          ))}
        </div>
        <form className="qa-input-bar" onSubmit={submit}>
          <input autoComplete="off" className="qa-input-field" placeholder="Ask about hackathons, Adrix, tech stack…" type="text" aria-label="Ask a question" value={input} onChange={(e) => setInput(e.target.value)} />
          <button aria-label="Send message" className="qa-send-btn" type="submit">
            <svg fill="none" height="15" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24" width="15"><line x1="22" x2="11" y1="2" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
          </button>
        </form>
      </div>
    </section>
  )
}
