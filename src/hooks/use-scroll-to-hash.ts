import { useEffect } from "react"
import { useLocation } from "react-router-dom"

/** On navigation, jump to the #hash target if there is one, otherwise to the top. */
export function useScrollToHash() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      // wait a frame so the new page has rendered
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
}
