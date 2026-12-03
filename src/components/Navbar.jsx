import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import portfolio from '../data/portfolio.js'
import { assetPath } from '../lib/assets.js'
import MagneticButton from './MagneticButton.jsx'

const LINKS = [
  { label: 'Jaisalmer', href: '#work', category: 'jaisalmer-tour' },
  { label: 'Work', href: '#work' },
  { label: 'Studio', href: '#studio' },
]

export default function Navbar({ onViewWork, onSelectCategory }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header className="fixed inset-x-0 top-0 z-[80] pt-[env(safe-area-inset-top)]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <nav
          className={`mt-3 flex h-14 items-center justify-between rounded-full px-4 transition-all duration-500 sm:px-5 ${
            scrolled || menuOpen
              ? 'glass border border-black/[0.06] shadow-glass'
              : 'bg-transparent'
          }`}
          aria-label="Main navigation"
        >
          <a href="#home" className="flex min-h-11 min-w-0 items-center gap-1.5 sm:gap-2.5" aria-label="VISUARK home">
            <img
              src={assetPath(portfolio.site.logo)}
              alt="VISUARK"
              width="1163"
              height="422"
              className="h-6 w-auto shrink-0 object-contain sm:h-8"
            />
            <span className="shrink-0 text-xs font-medium text-black/30 sm:text-sm" aria-hidden="true">×</span>
            <span className="truncate text-[13px] font-semibold tracking-[-0.01em] text-ink sm:text-base">@chamkeela_traveller</span>
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(event) => {
                    if (link.category) {
                      event.preventDefault()
                      onSelectCategory?.(link.category)
                      return
                    }
                    if (link.href === '#work') onViewWork?.(event)
                  }}
                  className="inline-flex min-h-11 items-center rounded-full px-4 text-sm text-ink/65 transition-colors hover:text-ink"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="ml-2">
              <MagneticButton as="a" href="#contact" variant="primary" className="min-h-[38px] px-5 text-[13px]">
                Contact
              </MagneticButton>
            </li>
          </ul>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </nav>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="mx-4 mt-2 overflow-hidden rounded-3xl glass border border-black/[0.06] shadow-glass md:hidden"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul className="flex flex-col p-4">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(event) => {
                      setMenuOpen(false)
                      if (link.category) {
                        event.preventDefault()
                        onSelectCategory?.(link.category)
                        return
                      }
                      if (link.href === '#work') onViewWork?.(event)
                    }}
                    className="flex min-h-11 items-center rounded-2xl px-3 text-base font-medium text-ink/80 transition-colors hover:bg-black/[0.04]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="pt-3">
                <MagneticButton as="a" href="#contact" onClick={() => setMenuOpen(false)} className="w-full">
                  Contact
                </MagneticButton>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
