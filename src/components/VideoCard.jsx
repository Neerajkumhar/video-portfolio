import { useEffect, useId, useRef, useState } from 'react'
import { Play, VideoOff } from 'lucide-react'
import { useVideoVisibility } from '../hooks/useVideoVisibility.js'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js'
import { registerPreview, setPreviewWanted, unregisterPreview } from '../lib/previewController.js'
import { assetPath, formatCount, formatDuration } from '../lib/assets.js'

const VARIANT_CLASSES = {
  gallery: 'aspect-[9/16]',
  marquee: 'aspect-[9/16]',
  marqueeWide: 'aspect-[9/16]',
  category: 'aspect-[9/16]',
  featured: 'aspect-[9/16]',
  featuredWide: 'aspect-[9/16]',
}

export default function VideoCard({
  video,
  onOpen,
  variant = 'gallery',
  className = '',
  autoPlayPreview = false,
  showMeta = true,
}) {
  const containerRef = useRef(null)
  const videoRef = useRef(null)
  const [hovered, setHovered] = useState(false)
  const [failed, setFailed] = useState(false)
  const previewId = useId()
  const isVisible = useVideoVisibility(containerRef, { rootMargin: autoPlayPreview ? '320px' : '140px' })
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const element = videoRef.current
    if (!element || failed) return undefined
    registerPreview(previewId, element)
    return () => unregisterPreview(previewId)
  }, [previewId, failed])

  useEffect(() => {
    const wanted = Boolean(isVisible && !reducedMotion && !failed && (hovered || autoPlayPreview))
    setPreviewWanted(previewId, wanted, hovered && !autoPlayPreview)
  }, [previewId, isVisible, reducedMotion, failed, hovered, autoPlayPreview])

  useEffect(() => {
    if (!isVisible && videoRef.current?.readyState > 0) {
      try {
        videoRef.current.currentTime = 0
      } catch {
        return
      }
    }
  }, [isVisible])

  const aspect = VARIANT_CLASSES[variant] || VARIANT_CLASSES.gallery

  return (
    <button
      ref={containerRef}
      type="button"
      onClick={() => onOpen?.(video)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      aria-label={`Open ${video.title} from ${video.categoryLabel}`}
      className={`group relative block w-full overflow-hidden rounded-[1.75rem] bg-[#e8e8ed] text-left shadow-soft ring-1 ring-black/[0.05] transition duration-500 hover:-translate-y-1 hover:shadow-glass focus-visible:ring-brand ${aspect} ${className}`}
    >
      {failed ? (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#f0f0f3] px-4 text-center">
          <VideoOff className="h-6 w-6 text-muted" aria-hidden="true" />
          <span className="text-xs font-medium text-muted">Preview unavailable</span>
          <span className="line-clamp-2 text-xs text-ink/60">{video.title}</span>
        </span>
      ) : (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          poster={assetPath(video.poster)}
          preload={isVisible ? 'metadata' : 'none'}
          muted
          loop
          playsInline
          disablePictureInPicture
          onError={() => setFailed(true)}
        >
          <source src={assetPath(video.previewSrc)} type="video/mp4" />
        </video>
      )}

      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-black/0 opacity-90" />

      <span className="pointer-events-none absolute left-4 top-4 flex items-center gap-2">
        <span className="rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-medium text-ink backdrop-blur-md">
          {formatCount(video.index)}
        </span>
        {autoPlayPreview && <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />}
      </span>

      <span className="pointer-events-none absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/75 text-ink opacity-100 backdrop-blur-md transition duration-300 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
      </span>

      {showMeta && (
        <span className="pointer-events-none absolute inset-x-3 bottom-3 block rounded-2xl bg-white/72 p-4 backdrop-blur-md">
          <span className="block text-[11px] font-medium text-brand">{video.categoryLabel}</span>
          <span className="mt-1 block truncate text-sm font-semibold tracking-[-0.01em] text-ink">
            {video.title}
          </span>
          <span className="mt-1 block text-xs text-ink/55">{formatDuration(video.duration)}</span>
        </span>
      )}
    </button>
  )
}
