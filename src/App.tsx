import { Route, Routes } from "react-router-dom"
import Home from "@/pages/Home"
import Gallery from "@/pages/Gallery"
import { Cursor } from "@/components/site/Cursor"
import { ScrollProgress } from "@/components/site/ScrollProgress"
import { ToastProvider } from "@/components/site/Toast"
import { useScrollToHash } from "@/hooks/use-scroll-to-hash"

export default function App() {
  useScrollToHash()
  return (
    <ToastProvider>
      <ScrollProgress />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Cursor />
    </ToastProvider>
  )
}
