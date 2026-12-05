import Nav from './components/Nav'
import BootOverlay from './components/BootOverlay'
import RecruiterMode from './components/RecruiterMode'
import World from './three/World'
import Hero from './sections/Hero'
import About from './sections/About'
import Skills from './sections/Skills'
import Projects from './sections/Projects'
import Journey from './sections/Journey'
import Contact from './sections/Contact'
import { Footer } from './sections/Contact'
import { useUI } from './store/useUI'
import { useSmoothScroll } from './hooks/useSmoothScroll'

export default function App() {
  const recruiter = useUI((s) => s.recruiter)

  useSmoothScroll(!recruiter)

  return (
    <div className="grain relative min-h-screen bg-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:font-mono focus:text-[11px] focus:uppercase focus:tracking-widest focus:text-ink"
      >
        Skip to content
      </a>

      {!recruiter && <World />}
      {!recruiter && <BootOverlay />}

      <Nav />

      {/* The canvas sits behind; only real UI containers capture pointers, so
          hovering the empty stages reaches the 3D scene. */}
      <main id="main" className="pointer-events-none relative z-10">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Journey />
        <Contact />
      </main>

      <Footer />

      {recruiter && <RecruiterMode />}
    </div>
  )
}
