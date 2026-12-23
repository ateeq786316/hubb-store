import { ArrowRight, ShieldCheck, Banknote, RotateCcw } from 'lucide-react'
import { store } from '../config/store'

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="relative min-h-[86vh] flex items-center">
        <img src={store.heroImage} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/70 to-ink-950/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/40" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 w-full py-24">
          <p className="text-bronze-400 text-xs sm:text-sm font-bold tracking-[0.3em] uppercase mb-6">
            {store.tagline}
          </p>
          <h1 className="font-display text-ivory-50 font-medium text-6xl sm:text-8xl lg:text-9xl leading-[0.95] tracking-tight">
            {store.heroTitle}
            <br />
            <span className="italic text-bronze-400">{store.heroAccent}</span>
          </h1>
          <p className="mt-7 text-ivory-50/70 text-base sm:text-lg max-w-lg font-medium leading-relaxed">
            {store.heroSubtitle}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a href="#shop" className="inline-flex items-center gap-2.5 rounded-full bg-bronze-500 hover:bg-bronze-400 text-ink-950 font-bold text-sm px-8 py-4 transition-all hover:-translate-y-0.5 shadow-xl shadow-ink-950/60">
              Shop the Collection <ArrowRight size={16} />
            </a>
            <a href="#categories" className="inline-flex items-center gap-2 rounded-full border border-ivory-50/30 text-ivory-50 hover:bg-ivory-50/10 font-bold text-sm px-8 py-4 transition-colors">
              Browse Categories
            </a>
          </div>

          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3 text-ivory-50/60 text-[13px] font-semibold">
            <span className="flex items-center gap-2"><Banknote size={16} className="text-bronze-400" /> Cash on Delivery</span>
            <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-bronze-400" /> 6-Angle Photo Proof</span>
            <span className="flex items-center gap-2"><RotateCcw size={16} className="text-bronze-400" /> Free Returns</span>
          </div>
        </div>
      </div>
    </section>
  )
}
