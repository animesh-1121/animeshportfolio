import { DealIntro } from "@/components/sections/DealIntro"
import { Hero } from "@/components/sections/Hero"
import { Highlights } from "@/components/sections/Highlights"
import { Work } from "@/components/sections/Work"
import { Wins } from "@/components/sections/Wins"
import { Experience } from "@/components/sections/Experience"
import { Leadership } from "@/components/sections/Leadership"
import { Education } from "@/components/sections/Education"
import { Adrix } from "@/components/sections/Adrix"
import { Ask } from "@/components/sections/Ask"
import { About } from "@/components/sections/About"
import { Certs } from "@/components/sections/Certs"
import { Faq } from "@/components/sections/Faq"
import { Nav } from "@/components/site/Nav"
import { Cta } from "@/components/site/Cta"
import { Footer } from "@/components/site/Footer"
import { useReveal } from "@/hooks/use-reveal"

export default function Home() {
  useReveal()
  return (
    <>
      <DealIntro />
      <Nav page="home" />
      <main className="container" id="home">
        <Hero />
        <Highlights />
        <Work />
        <Wins />
        <Experience />
        <Leadership />
        <Education />
        <Adrix />
        <Certs />
        <Ask />
        <About />
        <Faq />
        <Cta eyebrow="// next scene" title="Got an idea?" accent="Let's set it in motion." button="Start a conversation" />
        <Footer tag="portfolio v2026" page="home" />
      </main>
    </>
  )
}
