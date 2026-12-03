import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { assetPath } from '../lib/assets.js'

export default function VideoModal({ video, startTime = 0, onClose }) {
  const videoRef = useRef(null)
  const closeRef = useRef(null)
  const dialogRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      previousFocus?.focus?.()
    }
  }, [])

  useEffect(() => {
    const el = videoRef.current
    if (!el || !video) return
    setFailed(false)
    el.defaultMuted = false
    el.muted = false
    el.volume = 1

    const tryPlay = async () => {
      try {
        el.currentTime = Math.max(0, startTime || 0)
      } catch {
        // ignore seek errors before metadata
      }
      try {
        el.muted = false
        el.volume = 1
        await el.play()
      } catch {
        try {
          el.muted = true
          await el.play()
        } catch {
          // If playback still fails, keep poster visible; user can tap.
        }
      }
    }

    if (el.readyState >= 2) tryPlay()
    else el.addEventListener('loadeddata', tryPlay, { once: true })

    return () => {
      el.removeEventListener('loadeddata', tryPlay)
    }
  }, [video?.id, startTime])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'Tab') {
        const focusables = dialogRef.current?.querySelectorAll('button:not([disabled])')
        if (!focusables?.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const handleVideoTap = () => {
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      el.play().catch(() => {})
      return
    }
    if (el.muted) {
      el.muted = false
      el.volume = 1
      el.play().catch(() => {})
    }
  }

  if (!video) return null

  const w = video.width || 1080
  const h = video.height || 1920
  const isLandscape = w >= h
  const aspectRatio = `${w} / ${h}`
  const maxH = 'min(92dvh, 900px)'
  const maxW = isLandscape ? 'min(92vw, 1200px)' : 'min(92vw, calc(min(92dvh, 900px) * 9 / 16))'
  const dialogWidth = `min(${maxW}, calc(${maxH} * ${w} / ${h}))`

  return (
    <motion.div
      className="fixed inset-0 z-[120] flex h-[100dvh] items-center justify-center bg-black/20 p-4 backdrop-blur-xl sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Playing ${video.title}`}
        className="relative max-h-[min(92dvh,900px)]"
        style={{ aspectRatio, width: dialogWidth }}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="absolute inset-0 overflow-hidden rounded-[2rem] bg-black shadow-glass ring-1 ring-white/60">
          {failed ? (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm text-white/80">Video unavailable</div>
          ) : (
            <video
              ref={videoRef}
              data-reel-modal-video
              className={`h-full w-full ${isLandscape ? 'object-contain' : 'object-cover'}`}
              poster={assetPath(video.poster)}
              playsInline
              autoPlay
              preload="auto"
              controls={false}
              disablePictureInPicture
              onError={() => setFailed(true)}
              onClick={handleVideoTap}
            >
              <source src={assetPath(video.src)} type="video/mp4" />
            </video>
          )}
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close reel"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/70 text-ink backdrop-blur-md border border-black/[0.06] shadow-soft transition hover:bg-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </motion.div>
    </motion.div>
  )
}
