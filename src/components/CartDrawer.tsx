import { useEffect, useRef, useState } from 'react'
import { X, Trash2, ShoppingBag, Banknote, CheckCircle2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { placeOrder } from '../lib/api'
import { pkr, business, deliveryFeeFor } from '../config/store'

type Step = 'cart' | 'checkout' | 'done'

export default function CartDrawer() {
  const { items, total, isOpen, setOpen, remove, setQuantity, clear } = useCart()
  const [step, setStep] = useState<Step>('cart')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city] = useState('Lahore')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [orderId, setOrderId] = useState<string | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (isOpen) closeRef.current?.focus()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) {
      setStep('cart')
      setError(null)
    }
  }, [isOpen])

  if (!isOpen) return null

  const submitOrder = async () => {
    if (!name.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      setError('Please fill in all delivery fields')
      return
    }
    if (!/^(?:\+92|0092|92|0)?3\d{9}$/.test(phone.replace(/[\s-]/g, ''))) {
      setError('Enter a valid Pakistani mobile number — 03XX-XXXXXXX or +923XX-XXXXXXX')
      return
    }
    setError(null)
    setSubmitting(true)
    const res = await placeOrder(
      { name: name.trim(), phone: phone.trim(), address: address.trim(), city: city.trim() },
      items.map((i) => ({ product_id: i.product.id, size: i.size, quantity: i.quantity })),
      deliveryFeeFor(total),
    )
    setSubmitting(false)
    if (res.error) {
      setError(res.error)
      return
    }
    setOrderId(res.orderId)
    clear()
    setStep('done')
  }

  const inputCls =
    'w-full rounded-xl bg-ink-800 ring-1 ring-ivory-50/15 focus:ring-bronze-500 px-4 py-3 text-sm font-medium text-ivory-50 placeholder:text-ivory-50/30 outline-none transition-shadow'

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-ink-900 ring-1 ring-ivory-50/10 shadow-2xl flex flex-col animate-[slide-in_0.25s_ease-out]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-ivory-50/10">
          <h2 className="font-display text-xl text-ivory-50 flex items-center gap-2">
            <ShoppingBag size={18} className="text-bronze-400" />
            {step === 'cart' && 'Your Cart'}
            {step === 'checkout' && 'Delivery Details'}
            {step === 'done' && 'Order Placed'}
          </h2>
          <button ref={closeRef} onClick={() => setOpen(false)} aria-label="Close cart" className="grid place-items-center w-9 h-9 rounded-full text-ivory-50/70 hover:bg-ivory-50/10 transition-colors">
            <X size={18} />
          </button>
        </div>

        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="h-full grid place-items-center text-center">
                  <div>
                    <ShoppingBag size={40} className="mx-auto text-ivory-50/20" />
                    <p className="mt-4 font-display text-xl text-ivory-50/70">Your cart is empty</p>
                    <p className="mt-1.5 text-sm text-ivory-50/40">Add a pair you love</p>
                  </div>
                </div>
              ) : (
                items.map((i) => (
                  <div key={`${i.product.id}-${i.size}`} className="flex gap-3.5 rounded-2xl bg-ink-800 ring-1 ring-ivory-50/5 p-3">
                    {i.product.images[0] && (
                      <img src={i.product.images[0].url} alt="" className="w-20 h-24 rounded-xl object-cover shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-ivory-50 leading-snug truncate">{i.product.name}</p>
                      <p className="mt-0.5 text-xs font-semibold text-ivory-50/50">Size {i.size}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-lg ring-1 ring-ivory-50/15">
                          <button onClick={() => setQuantity(i.product.id, i.size, i.quantity - 1)} aria-label="Decrease" className="w-7 h-7 text-ivory-50/70 font-bold">−</button>
                          <span className="w-6 text-center text-xs font-bold text-ivory-50">{i.quantity}</span>
                          <button onClick={() => setQuantity(i.product.id, i.size, i.quantity + 1)} aria-label="Increase" className="w-7 h-7 text-ivory-50/70 font-bold">+</button>
                        </div>
                        <p className="text-sm font-bold text-bronze-400">{pkr(i.product.price * i.quantity)}</p>
                      </div>
                    </div>
                    <button onClick={() => remove(i.product.id, i.size)} aria-label="Remove item" className="self-start text-ivory-50/30 hover:text-red-400 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>
            {items.length > 0 && (
              <div className="border-t border-ivory-50/10 px-5 py-4 space-y-3">
                {/* free-delivery progress — classic CRO upsell lever */}
                {deliveryFeeFor(total) > 0 ? (
                  <div>
                    <p className="text-xs font-bold text-ivory-50/70">
                      Add <span className="text-bronze-400">{pkr(business.freeDeliveryAbove - total)}</span> more for free delivery
                    </p>
                    <div className="mt-1.5 h-1.5 rounded-full bg-ivory-50/10 overflow-hidden">
                      <div className="h-full rounded-full bg-bronze-500 transition-all duration-500" style={{ width: `${Math.min(100, (total / business.freeDeliveryAbove) * 100)}%` }} />
                    </div>
                  </div>
                ) : (
                  <p className="text-xs font-bold text-emerald-400">You've unlocked free delivery</p>
                )}
                <div className="space-y-1.5 text-sm font-semibold text-ivory-50/70">
                  <div className="flex justify-between"><span>Subtotal</span><span>{pkr(total)}</span></div>
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span>{deliveryFeeFor(total) === 0 ? <span className="text-emerald-400 font-bold">FREE</span> : pkr(deliveryFeeFor(total))}</span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-ivory-50/10">
                    <span>Total</span>
                    <span className="font-display text-xl text-ivory-50">{pkr(total + deliveryFeeFor(total))}</span>
                  </div>
                </div>
                <button onClick={() => setStep('checkout')} className="w-full rounded-full bg-bronze-500 hover:bg-bronze-400 text-ink-950 font-bold text-sm py-3.5 transition-colors">
                  Checkout — Cash on Delivery
                </button>
              </div>
            )}
          </>
        )}

        {step === 'checkout' && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
              <div className="flex items-center gap-2 rounded-xl bg-bronze-500/10 ring-1 ring-bronze-500/30 px-3.5 py-3">
                <Banknote size={16} className="text-bronze-400 shrink-0" />
                <p className="text-xs font-semibold text-ivory-50/80">
                  You pay <span className="text-bronze-400 font-bold">{pkr(total + deliveryFeeFor(total))} in cash</span> when the parcel arrives — nothing is charged now. {business.deliveryPromise}.
                </p>
              </div>
              <div>
                <label htmlFor="co-name" className="block text-xs font-bold text-ivory-50/60 mb-1.5">Full name</label>
                <input id="co-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ahmed Khan" />
              </div>
              <div>
                <label htmlFor="co-phone" className="block text-xs font-bold text-ivory-50/60 mb-1.5">Mobile number</label>
                <input id="co-phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0301 2345678" inputMode="tel" />
              </div>
              <div>
                <label htmlFor="co-address" className="block text-xs font-bold text-ivory-50/60 mb-1.5">Delivery address</label>
                <textarea id="co-address" className={inputCls} rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House 12, Street 4, DHA Phase 5" />
              </div>
              <div>
                <label htmlFor="co-city" className="block text-xs font-bold text-ivory-50/60 mb-1.5">City</label>
                <div className="relative">
                  <input id="co-city" className={`${inputCls} opacity-70 cursor-not-allowed`} value={city} readOnly aria-describedby="co-city-note" />
                  <span id="co-city-note" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-extrabold uppercase tracking-wider text-bronze-400">
                    Lahore only
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] font-medium text-ivory-50/40">We currently deliver within Lahore only — more cities soon.</p>
              </div>
              {error && <p role="alert" className="text-xs font-bold text-red-400">{error}</p>}
            </div>
            <div className="border-t border-ivory-50/10 px-5 py-4 space-y-2.5">
              <button onClick={submitOrder} disabled={submitting} className="w-full rounded-full bg-bronze-500 hover:bg-bronze-400 disabled:opacity-50 text-ink-950 font-bold text-sm py-3.5 transition-colors">
                {submitting ? 'Placing order…' : `Place Order — ${pkr(total + deliveryFeeFor(total))}`}
              </button>
              <button onClick={() => setStep('cart')} className="w-full rounded-full ring-1 ring-ivory-50/20 text-ivory-50/70 font-bold text-xs py-2.5 hover:bg-ivory-50/5 transition-colors">
                Back to cart
              </button>
            </div>
          </>
        )}

        {step === 'done' && (
          <div className="flex-1 grid place-items-center px-8 text-center">
            <div>
              <CheckCircle2 size={52} className="mx-auto text-emerald-400" />
              <h3 className="mt-5 font-display text-2xl text-ivory-50">Order confirmed</h3>
              <p className="mt-3 text-sm font-medium text-ivory-50/60 leading-relaxed">
                Your order {orderId && <span className="text-bronze-400 font-bold">#{orderId.slice(0, 8)}</span>} is with the store owner.
                It will be shipped via courier with tracking — you inspect the item at your doorstep and pay cash only if it matches the photos.
              </p>
              <button onClick={() => setOpen(false)} className="mt-7 rounded-full bg-bronze-500 hover:bg-bronze-400 text-ink-950 font-bold text-sm px-8 py-3 transition-colors">
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
