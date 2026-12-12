const FAQ: [string, string][] = [
  ["What kind of roles are you looking for?", "Data Engineering, Backend Development and MLOps: roles where I can build reliable, production-ready data and AI systems."],
  ["Can you work remotely?", "Yes. I'm open to remote and hybrid roles from Nagpur (IST, UTC+5:30), and comfortable working async across time zones."],
  ["How do you keep LLM outputs reliable?", "Multiple independent models critique each other (Mixture-of-Agents), outputs are validated against a schema, and a run stops only when passes agree — the approach behind Council Chambers."],
  ["What does Adrix do?", "Adrix is an AI agency I founded, with a team of 7–8. We build websites, custom software and AI ads for clients in solar, travel, real estate and local businesses, in Nagpur and across India. Results so far: two farming YouTube channels (Krishi Saathi and Shetkari Gyaan) at 50K+ subscribers each, both monetised, 1,000 Instagram followers in three days and 700K+ views for PNX, and a nursing course website with 900+ users."],
  ["Do you also do design?", "Yes. Posters, reels, photography and event shoots for Technex, HacKronyX and Ignite Forum, and I was content head for the FLAIR magazine. Through Adrix I also run creative direction for clients."],
]

export function Faq() {
  return (
    <section id="faq">
      <div className="section-eyebrow"><span>questions</span><span className="chip">faq</span></div>
      <div className="faq reveal">
        {FAQ.map(([q, a]) => (
          <details key={q}>
            <summary>{q}<span className="plus" aria-hidden="true" /></summary>
            <div className="faq-a">{a}</div>
          </details>
        ))}
      </div>
    </section>
  )
}
