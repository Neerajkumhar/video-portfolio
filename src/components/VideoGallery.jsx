import { useMemo, useRef } from 'react'
import { motion } from 'framer-motion'
import portfolio from '../data/portfolio.js'
import { assetPath, formatCount } from '../lib/assets.js'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js'
import { useHorizontalDrag } from '../hooks/useHorizontalDrag.js'
import VideoCard from './VideoCard.jsx'

const FILTERS = [{ id: 'all', name: 'All' }, ...portfolio.categories.map(({ id, name }) => ({ id, name }))]

function ReelMarqueeRow({ videos, onOpen, direction = 'left', duration = 56 }) {
  const rowRef = useRef(null)
  const { isDragging, dragHandlers } = useHorizontalDrag(rowRef)
  const shouldLoop = videos.length > 3
  const items = shouldLoop ? [...videos, ...videos] : videos

  return (
    <div
      ref={rowRef}
      {...dragHandlers}
      className={`reel-marquee overflow-x-auto scrollbar-hide select-none py-2 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      aria-label="Scrolling reel gallery"
    >
      <div
        className={`reel-track gap-4 sm:gap-5 ${shouldLoop ? (direction === 'right' ? 'reel-track-right' : 'reel-track-left') : ''}`}
        style={shouldLoop ? { '--reel-duration': `${duration}s` } : undefined}
      >
        {items.map((video, index) => {
          const duplicate = shouldLoop && index >= videos.length
          return (
            <div
              key={`${video.id}-${index}`}
              className={`${shouldLoop ? 'reel-float' : ''} w-[220px] shrink-0 xs:w-[250px] sm:w-[280px] lg:w-[320px]`}
              style={shouldLoop ? { '--float-duration': `${6 + (index % 5)}s`, '--float-delay': `${(index % 7) * -0.7}s` } : undefined}
              aria-hidden={duplicate ? 'true' : undefined}
            >
              <VideoCard
                video={video}
                onOpen={duplicate ? undefined : (item, startTime) => onOpen(item, startTime)}
                className={duplicate ? 'pointer-events-none' : ''}
                showMeta
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PhotoMarqueeRow({ photos, label, direction = 'left', duration = 52 }) {
  const rowRef = useRef(null)
  const { isDragging, dragHandlers } = useHorizontalDrag(rowRef)
  const shouldLoop = photos.length > 3
  const items = shouldLoop ? [...photos, ...photos] : photos

  return (
    <div
      ref={rowRef}
      {...dragHandlers}
      className={`reel-marquee overflow-x-auto scrollbar-hide select-none py-2 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      aria-label={`${label} photo gallery`}
    >
      <div
        className={`reel-track gap-4 sm:gap-5 ${shouldLoop ? (direction === 'right' ? 'reel-track-right' : 'reel-track-left') : ''}`}
        style={shouldLoop ? { '--reel-duration': `${duration}s` } : undefined}
      >
        {items.map((photo, index) => {
          const duplicate = shouldLoop && index >= photos.length
          return (
            <div
              key={`${photo}-${index}`}
              className={`${shouldLoop ? 'reel-float' : ''} w-[220px] shrink-0 xs:w-[250px] sm:w-[280px] lg:w-[320px]`}
              style={shouldLoop ? { '--float-duration': `${6 + (index % 5)}s`, '--float-delay': `${(index % 7) * -0.7}s` } : undefined}
              aria-hidden={duplicate ? 'true' : undefined}
            >
              <div className="group relative aspect-[3/4] overflow-hidden rounded-[1.75rem] bg-[#e8e8ed] shadow-soft ring-1 ring-black/[0.05]">
                <img
                  src={assetPath(photo)}
                  alt={duplicate ? '' : `${label} room photo ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-black/0 to-black/0" />
                <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-medium text-ink backdrop-blur-md">
                  {formatCount((index % photos.length) + 1)}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function VideoGallery({ activeCategory, onChangeCategory, onOpen }) {
  const reducedMotion = usePrefersReducedMotion()
  const videos = useMemo(
    () => (activeCategory === 'all' ? portfolio.videos : portfolio.videos.filter((video) => video.category === activeCategory)),
    [activeCategory],
  )

  const rows = useMemo(() => {
    if (videos.length <= 4) return [videos]
    const mid = Math.ceil(videos.length / 2)
    return [videos.slice(0, mid), videos.slice(mid)]
  }, [videos])

  const activeCategoryData = useMemo(
    () => portfolio.categories.find((category) => category.id === activeCategory),
    [activeCategory],
  )
  const photos = activeCategoryData?.photos || []

  return (
    <section id="work" className="scroll-mt-24 bg-canvas py-20 sm:py-28">
      <div className="mx-auto max-w-[1400px] px-[var(--page-gutter)]">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: reducedMotion ? 0 : 0.7 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-medium text-brand">Work</p>
          <h2 className="mt-3 font-display text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-ink">
            Reels in motion.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            A flowing 9:16 reel gallery — drifting like leaves, ready to play on tap.
          </p>
        </motion.div>

        <div className="mt-10 flex gap-2 overflow-x-auto pb-1 scrollbar-hide" role="group" aria-label="Filter videos by category">
          {FILTERS.map((filter) => {
            const count = filter.id === 'all' ? portfolio.videos.length : portfolio.categories.find((c) => c.id === filter.id)?.count || 0
            const active = activeCategory === filter.id
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => onChangeCategory(filter.id)}
                aria-pressed={active}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm transition-all duration-300 ${
                  active
                    ? 'bg-ink text-white shadow-soft'
                    : 'glass border border-black/[0.06] text-ink/70 hover:text-ink'
                }`}
              >
                <span>{filter.name}</span>
                <span className={`text-xs tabular-nums ${active ? 'text-white/60' : 'text-ink/40'}`}>{formatCount(count)}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-10 space-y-5 sm:space-y-6">
        {videos.length ? (
          rows.map((row, index) => (
            <ReelMarqueeRow
              key={`${activeCategory}-${index}-${row[0]?.id || 'row'}`}
              videos={row}
              onOpen={onOpen}
              direction={index % 2 ? 'right' : 'left'}
              duration={index % 2 ? 64 : 56}
            />
          ))
        ) : (
          <div className="mx-auto max-w-[1400px] px-[var(--page-gutter)]">
            <div role="status" className="rounded-3xl glass border border-black/[0.06] px-6 py-16 text-center shadow-soft">
              <p className="text-base font-medium text-ink">No videos in this category</p>
              <button type="button" onClick={() => onChangeCategory('all')} className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-brand">
                View all work
              </button>
            </div>
          </div>
        )}
      </div>

      {photos.length > 0 && (
        <div className="mt-14 sm:mt-16">
          <div className="mx-auto max-w-[1400px] px-[var(--page-gutter)]">
            <p className="text-sm font-medium text-brand">Room Photos</p>
            <h3 className="mt-3 font-display text-[clamp(1.5rem,3.4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.04em] text-ink">
              {activeCategoryData?.name} spaces.
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              A scrolling look through the room photos, moving left to right.
            </p>
          </div>
          <div className="mt-6">
            <PhotoMarqueeRow
              photos={photos}
              label={activeCategoryData?.name || 'Jaisalmer Tour'}
              direction="left"
              duration={52}
            />
          </div>
        </div>
      )}
    </section>
  )
}
