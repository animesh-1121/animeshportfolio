import { useEffect, useRef } from "react"
import { prefersReducedMotion } from "@/hooks/use-reduced-motion"

/** Counts from 0 up to `to` once `run` turns true. */
export function CountUp({ to, decimals = 0, run }: { to: number; decimals?: number; run: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!run || !ref.current) return
    const el = ref.current
    if (prefersReducedMotion()) { el.textContent = to.toFixed(decimals); return }
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min((now - start) / 1400, 1)
      el.textContent = (to * (1 - Math.pow(1 - p, 4))).toFixed(decimals)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, to, decimals])
  return <span ref={ref}>0</span>
}
