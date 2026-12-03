import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import Lenis from 'lenis'
import portfolio from './data/portfolio.js'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import VideoGallery from './components/VideoGallery.jsx'
import Footer from './components/Footer.jsx'
import VideoModal from './components/VideoModal.jsx'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion.js'

export default function App() {
  const [modal, setModal] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (reducedMotion) return undefined
    const lenis = new Lenis({ duration: 1, smoothWheel: true, wheelMultiplier: 0.9 })
    let frame
    const loop = (time) => {
      lenis.raf(time)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)

    const onAnchorClick = (event) => {
      const anchor = event.target.closest?.('a[href^="#"]')
      if (!anchor) return
      const id = anchor.getAttribute('href')
      if (!id || id === '#') return
      const target = document.querySelector(id)
      if (!target) return
      event.preventDefault()
      lenis.scrollTo(target, { offset: -88 })
    }

    document.addEventListener('click', onAnchorClick)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('click', onAnchorClick)
      lenis.destroy()
    }
  }, [reducedMotion])

  const openVideo = useCallback((video, startTime = 0) => {
    setModal({ video, startTime })
  }, [])

  const openShowreel = useCallback(() => {
    const video = portfolio.videos.find((item) => item.id === portfolio.hero.videoId) || portfolio.videos.find((item) => item.id === portfolio.showreel.videoId)
    if (video) openVideo(video)
  }, [openVideo])

  const openWork = useCallback((event) => {
    event?.preventDefault?.()
    setActiveCategory('jaisalmer-tour')
    document.getElementById('work')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }, [reducedMotion])

  const openCategory = useCallback((categoryId) => {
    setActiveCategory(categoryId)
    document.getElementById('work')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }, [reducedMotion])

  const closeModal = useCallback(() => setModal(null), [])

  return (
    <>
      <Navbar onViewWork={openWork} onSelectCategory={openCategory} />
      <main>
        <Hero onOpenShowreel={openShowreel} onViewWork={openWork} />
        <VideoGallery activeCategory={activeCategory} onChangeCategory={setActiveCategory} onOpen={openVideo} />
      </main>
      <Footer />
      <AnimatePresence>
        {modal && <VideoModal key="video-modal" video={modal.video} startTime={modal.startTime} onClose={closeModal} />}
      </AnimatePresence>
    </>
  )
}
