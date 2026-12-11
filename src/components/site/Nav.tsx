import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ThemeToggle } from "@/components/site/ThemeToggle"

const icons = {
  grid: (
    <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect height="7" rx="1.5" width="7" x="3" y="3" /><rect height="7" rx="1.5" width="7" x="14" y="3" /><rect height="7" rx="1.5" width="7" x="14" y="14" /><rect height="7" rx="1.5" width="7" x="3" y="14" /></svg>
  ),
  user: (
    <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
  ),
  camera: (
    <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3.5" /></svg>
  ),
}

/** Floating capsule nav. On the home page the indicator follows the scroll (Portfolio → About). */
export function Nav({ page }: { page: "home" | "gallery" }) {
  const [active, setActive] = useState(page === "gallery" ? 2 : 0)
  useEffect(() => {
    if (page !== "home") return
    const onScroll = () => {
      const about = document.getElementById("about")
      if (about) setActive(about.getBoundingClientRect().top < innerHeight * 0.45 ? 1 : 0)
    }
    addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => removeEventListener("scroll", onScroll)
  }, [page])

  const items = [
    { to: "/#top", label: "Portfolio", aria: "Portfolio", icon: icons.grid },
    { to: "/#about", label: "About Me", aria: "About me", icon: icons.user },
    { to: "/gallery", label: "Journey", aria: "Journey gallery", icon: icons.camera },
  ]
  return (
    <div className="nav-wrapper">
      <nav aria-label="Quick navigation" className="nav-capsule">
        <span className="nav-indicator" style={{ transform: `translateX(${active * 44}px)` }} aria-hidden="true" />
        {items.map((it, i) => (
          <Link
            key={it.to}
            className={"nav-icon-btn" + (i === active ? " is-active" : "")}
            data-tooltip={it.label}
            to={it.to}
            aria-label={it.aria}
            aria-current={page === "gallery" && i === 2 ? "page" : undefined}
          >
            {it.icon}
          </Link>
        ))}
        <span className="nav-divider" aria-hidden="true" />
        <ThemeToggle />
      </nav>
    </div>
  )
}
