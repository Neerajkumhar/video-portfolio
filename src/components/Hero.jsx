import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Play } from 'lucide-react'
import portfolio from '../data/portfolio.js'
import { assetPath } from '../lib/assets.js'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js'
import MagneticButton from './MagneticButton.jsx'

const heroVideo = portfolio.videos.find((video) => video.id === portfolio.hero.videoId) || portfolio.videos[0]

export default function Hero({ onOpenShowreel, onViewWork }) {
  const videoRef = useRef(null)
  const [videoFailed, setVideoFailed] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  const isLandscape = heroVideo.width >= heroVideo.height

  const reveal = (delay = 0) => ({
    initial: reducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reducedMotion ? 0 : 0.8, delay: reducedMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] },
  })

  return (
    <section id="home" className="relative overflow-hidden bg-canvas pt-28 sm:pt-32">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,1),rgba(245,245,247,1)_65%)]" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-12 px-[var(--page-gutter)] pb-16 lg:grid-cols-[1fr_minmax(280px,420px)] lg:gap-16 lg:pb-24">
        <div className="max-w-2xl">
          <motion.p {...reveal(0)} className="text-sm font-medium tracking-[-0.01em] text-brand">
            VISUARK × @chamkeela_traveller
          </motion.p>
          <motion.h1
            {...reveal(0.08)}
            className="mt-5 font-display text-[clamp(2.8rem,7vw,6.2rem)] font-semibold leading-[0.96] tracking-[-0.055em] text-ink"
          >
            Visual stories,
            <span className="block text-ink/45">crafted with precision.</span>
          </motion.h1>
          <motion.p
            {...reveal(0.16)}
            className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg"
          >
            {portfolio.site.description}
          </motion.p>
          <motion.div {...reveal(0.24)} className="mt-9 flex flex-wrap items-center gap-3">
            <MagneticButton as="a" href="#work" onClick={onViewWork}>
              View Work
            </MagneticButton>
            <MagneticButton variant="outline" onClick={onOpenShowreel}>
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Play Showreel
            </MagneticButton>
          </motion.div>
        </div>

        <motion.div
          {...reveal(0.2)}
          className={`mx-auto w-full ${isLandscape ? 'max-w-[760px]' : 'max-w-[420px]'} lg:mx-0 lg:justify-self-end`}
        >
          <div className="glass rounded-[2rem] border border-white/80 p-3 shadow-glass sm:p-4">
            <div className={`relative overflow-hidden rounded-[1.5rem] bg-[#e8e8ed] ${isLandscape ? 'aspect-video' : 'aspect-[9/16]'}`}>
              {!videoFailed ? (
                <video
                  ref={videoRef}
                  className="h-full w-full object-cover"
                  poster={assetPath(heroVideo.poster)}
                  autoPlay
                  muted
                  loop
                  playsInline
                  disablePictureInPicture
                  preload="metadata"
                  onError={() => setVideoFailed(true)}
                >
                  <source src={assetPath(heroVideo.src)} type="video/mp4" />
                </video>
              ) : (
                <img src={assetPath(heroVideo.poster)} alt="" className="h-full w-full object-cover" />
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/25 to-transparent" />
              <button
                type="button"
                onClick={onOpenShowreel}
                className="absolute bottom-4 left-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/75 px-4 text-sm font-medium text-ink backdrop-blur-md transition hover:bg-white"
                aria-label="Play showreel"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                Showreel
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
