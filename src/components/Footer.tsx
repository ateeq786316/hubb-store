import { Banknote, ShieldCheck, RotateCcw, Truck, MapPin, Clock } from 'lucide-react'
import { store, physicalStore } from '../config/store'

export default function Footer() {
  return (
    <footer id="about" className="mt-24 border-t border-ivory-50/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: Banknote, title: 'Cash on Delivery', body: 'No cards, no advance payment. Pay in cash when your order arrives.' },
            { icon: ShieldCheck, title: '6-Angle Proof', body: 'Every item photographed front, back, both sides, top and bottom. Nothing hidden.' },
            { icon: RotateCcw, title: 'Free Returns', body: 'Not as described at your doorstep? Hand it back to the courier. You pay nothing.' },
            { icon: Truck, title: 'Tracked Couriers', body: 'Shipped via Trax or inDrive with a live tracking ID on every order.' },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl bg-ink-900 ring-1 ring-ivory-50/8 p-6">
              <Icon size={20} className="text-bronze-400" />
              <h3 className="mt-4 font-display text-lg text-ivory-50">{title}</h3>
              <p className="mt-2 text-[13px] font-medium leading-relaxed text-ivory-50/50">{body}</p>
            </div>
          ))}
        </div>

        {/* Visit-us strip — the pitch: this website extends their physical shop, not replaces it */}
        <div className="mt-10 rounded-2xl ring-1 ring-bronze-500/25 bg-ink-900 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-bronze-400 mb-2">Visit our shop</p>
            <p className="flex items-start gap-2 text-sm font-semibold text-ivory-50/80">
              <MapPin size={15} className="text-bronze-400 mt-0.5 shrink-0" />
              {physicalStore.address}
            </p>
            <p className="mt-1.5 flex items-start gap-2 text-xs font-medium text-ivory-50/50">
              <Clock size={14} className="text-bronze-400 mt-0.5 shrink-0" />
              {physicalStore.hours}
            </p>
          </div>
          <a
            href={physicalStore.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full ring-1 ring-bronze-500/40 text-bronze-400 hover:bg-bronze-500 hover:text-ink-950 font-bold text-sm px-6 py-3 transition-colors whitespace-nowrap"
          >
            Get Directions
          </a>
        </div>

        <div className="mt-14 pt-8 border-t border-ivory-50/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-display font-semibold tracking-[0.18em] text-ivory-50 uppercase">{store.storeName}</p>
          <p className="text-xs font-medium text-ivory-50/40">
            {store.tagline} · Inspect before you pay
          </p>
        </div>
      </div>
    </footer>
  )
}
