import { Link } from "react-router-dom"
import { EMAIL } from "@/data/content"

export function Footer({ tag, page }: { tag: string; page: "home" | "gallery" }) {
  return (
    <footer>
      <div><span style={{ fontWeight: 600 }}>Animesh Tajne</span><span style={{ color: "var(--text-muted)", marginLeft: 8, fontSize: 12.5 }}>{tag}</span></div>
      <div className="footer-links">
        {page === "gallery" && <Link to="/">Portfolio</Link>}
        <a href="https://github.com/animesh-1121" rel="noopener noreferrer" target="_blank">GitHub</a>
        <a href="https://linkedin.com/in/animesh-tajne" rel="noopener noreferrer" target="_blank">LinkedIn</a>
        {page === "home" && <a href={`mailto:${EMAIL}`}>Email</a>}
        <a href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }) }}>Back to top ↑</a>
      </div>
    </footer>
  )
}
