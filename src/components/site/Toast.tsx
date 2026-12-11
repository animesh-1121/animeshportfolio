import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react"
import { Check } from "lucide-react"

const ToastCtx = createContext<(msg: string) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState("Copied")
  const [show, setShow] = useState(false)
  const timer = useRef<number>(0)
  const toast = useCallback((m: string) => {
    setMsg(m)
    setShow(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setShow(false), 2400)
  }, [])
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div aria-live="polite" className={"toast-pill" + (show ? " show" : "")} role="status">
        <Check size={15} color="#10B981" strokeWidth={2.5} />
        <span>{msg}</span>
      </div>
    </ToastCtx.Provider>
  )
}
