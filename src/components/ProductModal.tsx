import { useEffect, useRef, useState } from 'react'
import { X, ShoppingBag, ShieldCheck, Banknote, RotateCcw, Check } from 'lucide-react'
import type { Product } from '../types'
import { totalStock, stockForSize, onSale } from '../types'
import { useCart } from '../context/CartContext'
import { pkr, business, deliveryFeeFor } from '../config/store'

export default function ProductModal({ product, related, onSelect, onClose }: {
  product: Product
  related?: Product[]
  onSelect?: (p: Product) => void
  onClose: () => void
}) {
  const { add } = useCart()
  const [angleIdx, setAngleIdx] = useState(0)
  const [size, setSize] = useState<string | null>(null)
  const [qty, setQty] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setAngleIdx(0)
    setSize(null)
    setQty(1)
    setError(null)
  }, [product.id])

  useEffect(() => {
    closeRef.current?.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const soldOut = totalStock(product) <= 0
  const sale = onSale(product)
  const selectedStock = size ? stockForSize(product, size) : 0
  const currentImage = product.images[angleIdx]

  const handleAdd = () => {
    if (product.sizeStock.length > 0 && !size) {
      setError('Please select a size first')
      return
    }
    setError(null)
    add(product, size ?? 'One Size', qty)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1600)
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={product.name}>
      <div className="absolute inset-0 bg-ink-950/85 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-ink-900 ring-1 ring-ivory-50/10 shadow-2xl">
        <button ref={closeRef} onClick={onClose} aria-label="Close" className="absolute top-4 right-4 z-10 grid place-items-center w-10 h-10 rounded-full bg-ink-950/70 text-ivory-50 hover:bg-bronze-500 hover:text-ink-950 transition-colors">
          <X size={18} />
        </button>

        <div className="grid md:grid-cols-2">
          {/* Gallery */}
          <div className="p-5 sm:p-6">
            <div className="aspect-square rounded-2xl overflow-hidden bg-ink-800 ring-1 ring-ivory-50/10">
              {currentImage && <img src={currentImage.url} alt={`${product.name} — ${currentImage.angle} view`} className="h-full w-full object-cover" />}
            </div>
            <div className="mt-3 grid grid-cols-6 gap-2">
              {product.images.map((im, i) => (
                <button
                  key={im.angle}
                  onClick={() => setAngleIdx(i)}
                  aria-label={`${im.angle} view`}
                  className={`aspect-square rounded-lg overflow-hidden ring-2 transition-all ${i === angleIdx ? 'ring-bronze-500' : 'ring-ivory-50/10 opacity-60 hover:opacity-100'}`}
                >
                  <img src={im.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[12px] font-semibold text-ivory-50/50">
              <ShieldCheck size={14} className="text-bronze-400" />
              All six angles photographed — nothing hidden
            </p>
          </div>

          {/* Details */}
          <div className="p-5 sm:p-6 md:pl-2 flex flex-col">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-bronze-400">{product.category}</p>
            <h2 className="font-display font-medium text-3xl text-ivory-50 mt-1.5">{product.name}</h2>
            {product.brand && <p className="mt-1 text-sm font-semibold text-ivory-50/50">{product.brand}{product.color ? ` · ${product.color}` : ''}</p>}

            <p className="mt-4 text-[15px] leading-relaxed text-ivory-50/70 font-medium whitespace-pre-line">{product.description}</p>

            {product.sizeStock.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-ivory-50/60">Select size</span>
                  {error && <span role="alert" className="text-xs font-bold text-red-400">{error}</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizeStock.map((x) => {
                    const out = x.stock <= 0
                    return (
                      <button
                        key={x.size}
                        onClick={() => { if (!out) { setSize(x.size); setError(null); setQty(1) } }}
                        disabled={out}
                        title={out ? 'Sold out in this size' : undefined}
                        className={`min-w-11 px-3 h-11 rounded-xl text-sm font-bold transition-all ${
                          out
                            ? 'ring-1 ring-ivory-50/10 text-ivory-50/25 line-through cursor-not-allowed'
                            : size === x.size
                              ? 'bg-bronze-500 text-ink-950 shadow-lg shadow-bronze-500/20'
                              : 'ring-1 ring-ivory-50/20 text-ivory-50/80 hover:ring-ivory-50/50'
                        }`}
                      >
                        {x.size}
                      </button>
                    )
                  })}
                </div>
                {product.fitNote && (
                  <p className="mt-2.5 text-[12px] font-semibold text-bronze-400/90">{product.fitNote}</p>
                )}
                {size && selectedStock <= 3 && selectedStock > 0 && (
                  <p className="mt-1.5 text-[12px] font-bold text-amber-400">Only {selectedStock} left in size {size}</p>
                )}
              </div>
            )}

            <div className="mt-5 flex items-center gap-4">
              <div className="flex items-center rounded-xl ring-1 ring-ivory-50/20">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity" className="w-10 h-11 text-ivory-50/80 hover:text-ivory-50 text-lg font-bold">−</button>
                <span className="w-8 text-center text-ivory-50 font-bold text-sm">{qty}</span>
                <button onClick={() => setQty(Math.min(size ? selectedStock : 1, qty + 1))} aria-label="Increase quantity" className="w-10 h-11 text-ivory-50/80 hover:text-ivory-50 text-lg font-bold">+</button>
              </div>

            </div>

            <div className="mt-auto pt-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-ivory-50/50">Price</span>
                <span className="font-display text-3xl text-ivory-50">
                  {pkr(product.price)}
                  {sale && (
                    <span className="ml-3 align-middle">
                      <span className="text-base font-semibold text-ivory-50/35 line-through">{pkr(product.compareAtPrice)}</span>
                      <span className="ml-2 rounded-full bg-red-600 text-ivory-50 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5">Sale</span>
                    </span>
                  )}
                </span>
              </div>
              <button
                onClick={handleAdd}
                disabled={soldOut}
                className={`w-full inline-flex items-center justify-center gap-2.5 rounded-full py-4 font-bold text-sm transition-all ${soldOut ? 'bg-ink-700 text-ivory-50/40 cursor-not-allowed' : added ? 'bg-emerald-500 text-ink-950' : 'bg-bronze-500 hover:bg-bronze-400 text-ink-950 hover:-translate-y-0.5 shadow-xl shadow-bronze-500/10'}`}
              >
                {soldOut ? 'Sold Out' : added ? <><Check size={17} /> Added to Cart</> : <><ShoppingBag size={17} /> Add to Cart</>}
              </button>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[
                  { icon: Banknote, label: 'Cash on Delivery' },
                  { icon: ShieldCheck, label: 'Inspect on Arrival' },
                  { icon: RotateCcw, label: 'Free Returns' },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="rounded-xl bg-ink-800 ring-1 ring-ivory-50/5 px-2 py-3">
                    <Icon size={16} className="mx-auto text-bronze-400" />
                    <p className="mt-1.5 text-[10.5px] font-bold text-ivory-50/60">{label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-center text-[12px] font-semibold text-ivory-50/50">
                {business.deliveryPromise}
                {' · '}
                {deliveryFeeFor(product.price * qty) === 0
                  ? <span className="text-emerald-400 font-bold">Free delivery</span>
                  : <>Delivery {pkr(business.deliveryFee)} — free over {pkr(business.freeDeliveryAbove)}</>}
              </p>
            </div>
          </div>
        </div>

        {/* Related products — keeps shoppers browsing instead of dead-ending */}
        {related && related.length > 0 && (
          <div className="border-t border-ivory-50/10 px-5 sm:px-6 py-5">
            <h3 className="font-display text-lg text-ivory-50 mb-3.5">You may also like</h3>
            <div className="flex gap-3.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1">
              {related.map((r) => (
                <button
                  key={r.id}
                  onClick={() => onSelect?.(r)}
                  className="group shrink-0 w-36 text-left"
                >
                  <div className="aspect-square rounded-xl overflow-hidden bg-ink-800 ring-1 ring-ivory-50/10">
                    {r.images[0] && <img src={r.images[0].url} alt={r.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                  </div>
                  <p className="mt-2 text-xs font-bold text-ivory-50 leading-snug truncate">{r.name}</p>
                  <p className="text-xs font-bold text-bronze-400">{pkr(r.price)}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
