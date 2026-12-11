import { useEffect, useState } from "react"
import { prefersReducedMotion } from "@/hooks/use-reduced-motion"

type Theme = "light" | "dark"
const KEY = "theme"
const current = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light")

/**
 * Sun / moon button for the nav. The choice is saved; until someone picks one the site follows the system setting
 * (index.html applies it before first paint, so there is no flash). Where the browser supports View Transitions the
 * new theme spreads out from the button in a circle; elsewhere the colours cross-fade.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(current)

  // follow the system setting while the visitor hasn't chosen
  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)")
    const on = () => {
      if (localStorage.getItem(KEY)) return
      const t: Theme = mq.matches ? "dark" : "light"
      document.documentElement.dataset.theme = t
      setTheme(t)
    }
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = theme === "dark" ? "light" : "dark"
    const apply = () => {
      document.documentElement.dataset.theme = next
      localStorage.setItem(KEY, next)
      setTheme(next)
    }
    const root = document.documentElement
    const vt = (document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }).startViewTransition
    if (prefersReducedMotion()) return apply()
    if (!vt) {
      root.classList.add("theme-fading")
      apply()
      setTimeout(() => root.classList.remove("theme-fading"), 400)
      return
    }
    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    vt.call(document, apply).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 600, easing: "cubic-bezier(.16,1,.3,1)", pseudoElement: "::view-transition-new(root)" },
      )
    })
  }

  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
  return (
    <button type="button" className="nav-icon-btn theme-toggle" onClick={toggle} aria-label={label} data-tooltip={theme === "dark" ? "Light mode" : "Dark mode"}>
      <svg className="ic-moon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      <svg className="ic-sun" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  )
}
