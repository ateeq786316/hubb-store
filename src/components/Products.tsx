import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import type { Product } from '../types'
import { totalStock, onSale } from '../types'
import { fetchProducts } from '../lib/api'
import { pkr, store } from '../config/store'
import ProductModal from './ProductModal'

function ProductCard({ p, onOpen }: { p: Product; onOpen: () => void }) {
  const stock = totalStock(p)
  const soldOut = stock <= 0
  const sale = onSale(p)
  const discount = sale ? Math.round((1 - p.price / (p.compareAtPrice ?? p.price)) * 100) : 0
  return (
    <article
      className="group cursor-pointer"
      onClick={onOpen}
      role="button"
      tabIndex={0}
      aria-label={`${p.name}, ${pkr(p.price)}, view details`}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen() } }}
    >
      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-ink-800 ring-1 ring-ivory-50/10">
        {p.images[0] && (
          <img src={p.images[0].url} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        )}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {sale && (
            <span className="rounded-full bg-red-600 text-ivory-50 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1">
              −{discount}% Sale
            </span>
          )}
          {soldOut ? (
            <span className="rounded-full bg-ink-950/90 text-ivory-50/90 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 ring-1 ring-ivory-50/20">
              Sold out
            </span>
          ) : stock <= 3 ? (
            <span className="rounded-full bg-bronze-500 text-ink-950 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1">
              Only {stock} left
            </span>
          ) : null}
        </div>
        <span className="absolute bottom-3 right-3 grid place-items-center w-9 h-9 rounded-full bg-ivory-50 text-ink-950 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all shadow-lg">
          <Plus size={17} />
        </span>
      </div>
      <div className="pt-3.5 px-0.5">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-ivory-50/40">{p.category}</p>
        <h3 className="font-display font-medium text-lg text-ivory-50 leading-snug mt-1">{p.name}</h3>
        <div className="mt-1.5 flex items-baseline justify-between gap-2">
          <p className="text-bronze-400 font-bold text-[15px] whitespace-nowrap">
            {pkr(p.price)}
            {sale && <span className="ml-2 text-[12px] font-semibold text-ivory-50/35 line-through">{pkr(p.compareAtPrice)}</span>}
          </p>
          {p.sizeStock.length > 0 && (
            <p className="text-[11px] font-semibold text-ivory-50/40 truncate">
              {p.sizeStock.slice(0, 4).map((x) => x.size).join(' · ')}{p.sizeStock.length > 4 ? '…' : ''}
            </p>
          )}
        </div>
      </div>
    </article>
  )
}

export default function Products({ filterCategory, searchQuery = '' }: { filterCategory?: string | null; searchQuery?: string }) {
  const [active, setActive] = useState<Product | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState<string | null>(filterCategory ?? null)

  useEffect(() => {
    fetchProducts().then((rows) => {
      setProducts(rows)
      setLoading(false)
    })
  }, [])

  useEffect(() => setCategory(filterCategory ?? null), [filterCategory])

  const q = searchQuery.trim().toLowerCase()
  let shown = category ? products.filter((p) => p.category === category) : products
  if (q) {
    shown = shown.filter((p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.color.toLowerCase().includes(q),
    )
  }

  return (
    <section id="shop" className="mx-auto max-w-7xl px-4 sm:px-6 pt-20 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-bronze-400 text-xs font-bold tracking-[0.25em] uppercase mb-2">The Collection</p>
          <h2 className="font-display text-3xl sm:text-5xl font-medium text-ivory-50">
            {q ? `Results for “${searchQuery.trim()}”` : category ?? 'Every Pair, Inspected'}
          </h2>
          <p className="mt-2 text-sm text-ivory-50/50 font-medium">
            Photographed from all six angles — what you see is what arrives
          </p>
        </div>
        {category && (
          <button onClick={() => setCategory(null)} className="rounded-full ring-1 ring-ivory-50/20 text-ivory-50/80 text-xs font-bold px-4 py-2 hover:bg-ivory-50 hover:text-ink-950 transition-colors">
            Clear filter ×
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] rounded-2xl bg-ink-800 animate-pulse" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-2xl ring-1 ring-ivory-50/10 bg-ink-900 p-12 text-center">
          <p className="font-display text-2xl text-ivory-50/80">Nothing here yet</p>
          <p className="mt-2 text-sm text-ivory-50/50">
            {products.length === 0
              ? `The owner hasn't listed products yet — check back soon.`
              : q
                ? 'Nothing matches your search — try a different term.'
                : 'No products in this category yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
          {shown.map((p) => (
            <ProductCard key={p.id} p={p} onOpen={() => setActive(p)} />
          ))}
        </div>
      )}

      {active && (
        <ProductModal
          product={active}
          related={products.filter((p) => p.id !== active.id).sort((a, b) => (a.category === active.category ? -1 : 0) - (b.category === active.category ? -1 : 0)).slice(0, 6)}
          onSelect={(p) => setActive(p)}
          onClose={() => setActive(null)}
        />
      )}
    </section>
  )
}
