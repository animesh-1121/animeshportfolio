import { useEffect } from "react"

const SELECTOR = ".reveal:not(.in), .reveal-stagger:not(.in)"

/**
 * Adds `.in` to every `.reveal` / `.reveal-stagger` once it scrolls into view, including elements that mount later
 * (state changes, lazy sections, hot reloads).
 */
export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in")
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    )
    const scan = (root: ParentNode) => {
      if (root instanceof Element && root.matches(SELECTOR)) io.observe(root)
      root.querySelectorAll(SELECTOR).forEach((el) => io.observe(el))
    }
    scan(document)
    const mo = new MutationObserver((records) =>
      records.forEach((r) => r.addedNodes.forEach((n) => { if (n instanceof Element) scan(n) })),
    )
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
}
