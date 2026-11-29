import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { assetPath, formatDuration } from '../lib/assets.js'

const CONTROL_CLASS = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink/70 transition hover:bg-black/[0.05] hover:text-ink focus-visible:bg-black/[0.05]'

export default function VideoModal({ videos, index, onClose, onNavigate }) {
  const current = videos[index]
  const frameRef = useRef(null)
  const videoRef = useRef(null)
  const closeRef = useRef(null)
  const dialogRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(() => typeof window !== 'undefined' && (
    window.matchMedia?.('(hover: none)').matches || navigator.maxTouchPoints > 0
  ))
  const [volume, setVolume] = useState(0.8)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(current?.duration || 0)
  const [failed, setFailed] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const togglePlay = useCallback(() => {
    const video = videoRef.current
    if (!video || failed) return
    if (video.paused) {
      const attempt = video.play()
      if (attempt && typeof attempt.catch === 'function') attempt.catch(() => setPlaying(false))
    } else {
      video.pause()
    }
  }, [failed])

  const replay = useCallback(() => {
    const video = videoRef.current
    if (!video || failed) return
    video.currentTime = 0
    const attempt = video.play()
    if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {})
  }, [failed])

  const navigate = useCallback((direction) => {
    const length = videos.length
    if (!length) return
    onNavigate((index + direction + length) % length)
  }, [index, onNavigate, videos.length])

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
    const video = videoRef.current
    if (!video || !current) return
    setFailed(false)
    setCurrentTime(0)
    setDuration(current.duration || 0)
    video.volume = volume
    video.muted = muted
    video.load()
    const attempt = video.play()
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => {
        video.muted = true
        setMuted(true)
        video.play().catch(() => setPlaying(false))
      })
    }
  }, [current?.id])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined
    const updateTime = () => {
      setCurrentTime(video.currentTime || 0)
      if (Number.isFinite(video.duration)) setDuration(video.duration)
    }
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement))
    video.addEventListener('timeupdate', updateTime)
    video.addEventListener('loadedmetadata', updateTime)
    video.addEventListener('play', onPlay)
    video.addEventListener('pause', onPause)
    video.addEventListener('ended', onPause)
    video.addEventListener('webkitbeginfullscreen', onFullscreen)
    video.addEventListener('webkitendfullscreen', onFullscreen)
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => {
      video.removeEventListener('timeupdate', updateTime)
      video.removeEventListener('loadedmetadata', updateTime)
      video.removeEventListener('play', onPlay)
      video.removeEventListener('pause', onPause)
      video.removeEventListener('ended', onPause)
      video.removeEventListener('webkitbeginfullscreen', onFullscreen)
      video.removeEventListener('webkitendfullscreen', onFullscreen)
      document.removeEventListener('fullscreenchange', onFullscreen)
    }
  }, [current?.id])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        navigate(1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        navigate(-1)
      } else if (event.key === ' ' && event.target === document.body) {
        event.preventDefault()
        togglePlay()
      } else if (event.key === 'Tab') {
        const focusables = dialogRef.current?.querySelectorAll('button:not([disabled]), input:not([disabled])')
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
  }, [navigate, onClose, togglePlay])

  if (!current) return null

  const toggleFullscreen = async () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) await document.exitFullscreen()
      else document.webkitExitFullscreen?.()
      return
    }
    const video = videoRef.current
    if (video?.webkitEnterFullscreen) {
      video.webkitEnterFullscreen()
      return
    }
    try {
      await dialogRef.current?.requestFullscreen?.()
    } catch {
      setIsFullscreen(false)
    }
  }

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    if (videoRef.current) videoRef.current.muted = next
  }

  const changeVolume = (event) => {
    const next = Number(event.target.value)
    setVolume(next)
    setMuted(next === 0)
    if (videoRef.current) {
      videoRef.current.volume = next
      videoRef.current.muted = next === 0
    }
  }

  const seek = (event) => {
    const value = Number(event.target.value)
    setCurrentTime(value)
    if (videoRef.current) videoRef.current.currentTime = value
  }

  const progress = duration ? (currentTime / duration) * 100 : 0

  return (
    <motion.div
      className="fixed inset-0 z-[120] flex h-[100dvh] items-center justify-center bg-[#f5f5f7]/55 p-3 backdrop-blur-2xl sm:p-6"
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
        aria-label={`Now playing: ${current.title}`}
        className="glass relative flex h-full max-h-[min(92dvh,900px)] w-full max-w-[min(92vw,460px)] flex-col overflow-hidden rounded-[2.25rem] border border-white/70 shadow-glass"
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 10 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-4 sm:px-5">
          <div className="min-w-0 rounded-full bg-white/55 px-3 py-1.5 backdrop-blur-md">
            <p className="truncate text-[11px] font-medium text-ink/70">{current.categoryLabel}</p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close video player" className={`${CONTROL_CLASS} bg-white/55 backdrop-blur-md`}>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div ref={frameRef} className="relative min-h-0 flex-1 bg-[#111]/[0.04]">
          {failed ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
              <p className="text-base font-semibold text-ink">Video unavailable</p>
              <p className="text-sm text-muted">{current.originalName}</p>
              <button type="button" onClick={() => navigate(1)} className="mt-1 inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm text-white">
                Next
              </button>
            </div>
          ) : (
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-contain"
              poster={assetPath(current.poster)}
              playsInline
              preload="auto"
              onError={() => setFailed(true)}
              onClick={togglePlay}
            >
              <source src={assetPath(current.src)} type="video/mp4" />
              Your browser does not support HTML5 video.
            </video>
          )}
        </div>

        <div className="shrink-0 px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
          <div className="mb-2 flex items-center justify-between gap-3 text-[11px] text-muted">
            <span className="truncate">{current.title}</span>
            <span className="shrink-0 tabular-nums">{formatDuration(currentTime)} / {formatDuration(duration)}</span>
          </div>
          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Math.min(currentTime, duration || 0)}
            onChange={seek}
            aria-label="Video progress"
            className="range-touch -my-5 block w-full cursor-pointer"
            style={{ '--range-progress': `${progress}%` }}
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button type="button" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} className={CONTROL_CLASS}>
                {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
              </button>
              <button type="button" onClick={replay} aria-label="Replay video" className={CONTROL_CLASS}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-1 rounded-full bg-white/55 p-1 backdrop-blur-md">
              <button type="button" onClick={() => navigate(-1)} aria-label="Previous video" className={CONTROL_CLASS}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'} className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white transition hover:bg-black/80">
                {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="ml-0.5 h-4 w-4" aria-hidden="true" />}
              </button>
              <button type="button" onClick={() => navigate(1)} aria-label="Next video" className={CONTROL_CLASS}>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button type="button" onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} className={CONTROL_CLASS}>
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
