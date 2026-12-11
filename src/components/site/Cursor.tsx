import { useEffect, useRef } from "react"
import { hasFinePointer, prefersReducedMotion } from "@/hooks/use-reduced-motion"

const HOVER = "a, button, summary, [data-full], .spin-stage, .mc, .gf-root"
const DARK = ".adrix-band, .cta-block, .prompt-card, .scene-tile, .bento-item-5, .lightbox, .deal"

/** Custom cursor: a dot and a lagging ring, inverted over dark sections. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return
    let mx = -100, my = -100, rx = -100, ry = -100, raf = 0
    const body = document.body
    const move = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
      body.classList.add("has-cursor")
      const t = e.target as Element
      body.classList.toggle("cursor-hover", !!t.closest?.(HOVER))
      body.classList.toggle("cursor-dark", !!t.closest?.(DARK))
    }
    const leave = () => body.classList.remove("has-cursor")
    const loop = () => {
      rx += (mx - rx) * 0.18
      ry += (my - ry) * 0.18
      if (dot.current) dot.current.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`
      raf = requestAnimationFrame(loop)
    }
    addEventListener("pointermove", move, { passive: true })
    document.addEventListener("pointerleave", leave)
    loop()
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener("pointermove", move)
      document.removeEventListener("pointerleave", leave)
      body.classList.remove("has-cursor", "cursor-hover", "cursor-dark")
    }
  }, [])
  return (
    <>
      <div className="cursor-ring" ref={ring} aria-hidden="true" />
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
    </>
  )
}
