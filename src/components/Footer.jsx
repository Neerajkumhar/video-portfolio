import { useState } from 'react'
import { Copy, Share2 } from 'lucide-react'
import portfolio from '../data/portfolio.js'
import { assetPath } from '../lib/assets.js'

const CAPABILITIES = ['Video Editing', 'Creative Direction', 'Production', 'Social Content']

export default function Footer() {
  const [status, setStatus] = useState('')

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setStatus('Link copied.')
    } catch {
      setStatus('Copy the address bar to share.')
    }
  }

  const share = async () => {
    if (!navigator.share) return copyLink()
    try {
      await navigator.share({ title: 'VISUARK × @chamkeela_traveller', url: window.location.href })
    } catch {
      setStatus('')
    }
  }

  return (
    <footer id="studio" className="scroll-mt-24 bg-canvas pb-10 pt-20 sm:pt-28">
      <div className="mx-auto max-w-[1400px] px-[var(--page-gutter)]">
        <div className="glass rounded-[2rem] border border-white/80 p-8 shadow-glass sm:p-10 lg:p-12">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="text-sm font-medium text-brand">Studio</p>
              <h2 className="mt-3 max-w-xl font-display text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-ink">
                Simple stories. Strong impact.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
                Visuark creates visual content that helps brands communicate clearly. A focused collaboration with @chamkeela_traveller brings every reel to life with intent.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3" id="contact">
                <button
                  type="button"
                  onClick={share}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition hover:bg-black/80"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  Share portfolio
                </button>
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-sm font-medium text-ink transition hover:bg-white"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy link
                </button>
                <span role="status" aria-live="polite" className="min-h-[1.25rem] text-sm text-brand">{status}</span>
              </div>
            </div>

            <div className="lg:justify-self-end">
              <p className="text-sm font-medium text-ink">Capabilities</p>
              <ul className="mt-4 space-y-3">
                {CAPABILITIES.map((item) => (
                  <li key={item} className="text-base text-muted">{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-4 border-t border-black/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <a href="#home" aria-label="VISUARK home" className="inline-flex min-h-11 items-center gap-2">
              <img src={assetPath(portfolio.site.logo)} alt="VISUARK" width="1163" height="422" className="h-7 w-auto object-contain" />
              <span className="text-xs text-black/30" aria-hidden="true">×</span>
              <span className="text-xs font-medium text-ink/65">@chamkeela_traveller</span>
            </a>
            <p className="text-xs text-muted">© {new Date().getFullYear()} VISUARK. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
