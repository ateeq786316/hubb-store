import { useRef } from 'react'
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react'
import { store } from '../config/store'

export default function Categories({ onSelect }: { onSelect?: (category: string) => void }) {
  const scroller = useRef<HTMLDivElement>(null)
  const scroll = (dir: number) => scroller.current?.scrollBy({ left: dir * 320, behavior: 'smooth' })

  return (
    <section id="categories" className="mx-auto max-w-7xl px-4 sm:px-6 pt-20">
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-bronze-400 text-xs font-bold tracking-[0.25em] uppercase mb-2">Collections</p>
          <h2 className="font-display text-3xl sm:text-5xl font-medium text-ivory-50">Shop by Category</h2>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <button onClick={() => scroll(-1)} aria-label="Scroll left" className="grid place-items-center w-10 h-10 rounded-full ring-1 ring-ivory-50/20 text-ivory-50/70 hover:bg-ivory-50 hover:text-ink-950 transition-colors">
            <ChevronLeft size={17} />
          </button>
          <button onClick={() => scroll(1)} aria-label="Scroll right" className="grid place-items-center w-10 h-10 rounded-full ring-1 ring-ivory-50/20 text-ivory-50/70 hover:bg-ivory-50 hover:text-ink-950 transition-colors">
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div ref={scroller} className="flex gap-4 overflow-x-auto no-scrollbar snap-x pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
        {store.categories.map((c) => (
          <button
            key={c.name}
            onClick={() => onSelect?.(c.name)}
            className="group relative shrink-0 w-52 sm:w-64 aspect-[4/5] rounded-2xl overflow-hidden snap-start text-left ring-1 ring-ivory-50/10"
          >
            <img src={c.image} alt={c.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/95 via-ink-950/20 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-5 flex items-end justify-between">
              <h3 className="text-ivory-50 font-display font-medium text-xl leading-tight">{c.name}</h3>
              <span className="grid place-items-center w-8 h-8 rounded-full bg-ivory-50/10 backdrop-blur text-ivory-50 group-hover:bg-bronze-500 group-hover:text-ink-950 transition-colors">
                <ArrowUpRight size={15} />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
