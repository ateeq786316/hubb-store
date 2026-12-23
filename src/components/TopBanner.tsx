import { X, ArrowRight } from 'lucide-react'
import { useState } from 'react'

export default function TopBanner() {
  const [visible, setVisible] = useState(true)
  if (!visible) return null
  return (
    <div className="relative bg-[#16281f] text-cream-50 text-xs sm:text-sm py-2.5 px-4 text-center">
      <p className="font-medium tracking-wide">
        <span className="mr-1">✦</span>
        Next Flea Market: <span className="font-semibold text-amber-200">26–27 April 2025</span>
        <span className="mx-2 text-cream-50/40">·</span>
        Jinnah Convention Center, Lahore
        <a href="#events" className="ml-3 inline-flex items-center gap-1 text-orange-400 font-semibold hover:text-orange-300 transition-colors">
          Register Now <ArrowRight size={13} />
        </a>
      </p>
      <button
        onClick={() => setVisible(false)}
        aria-label="Dismiss banner"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-cream-50/60 hover:text-cream-50 transition-colors"
      >
        <X size={15} />
      </button>
    </div>
  )
}
