import { useState } from 'react'
import { Star, ArrowRight, Store } from 'lucide-react'
import { vendors, vendorCtaImage } from '../data/mockData'

function VendorCard({ v }: { v: (typeof vendors)[number] }) {
  const [following, setFollowing] = useState(false)
  return (
    <div className="flex flex-col items-center text-center rounded-2xl bg-cream-50 ring-1 ring-forest-900/10 p-5 hover:shadow-lg hover:shadow-forest-950/10 hover:-translate-y-1 transition-all">
      <img src={v.avatar} alt={v.name} loading="lazy" className="w-16 h-16 rounded-full object-cover ring-2 ring-orange-500/30" />
      <h3 className="mt-3 font-bold text-[14px] text-forest-900 leading-tight">{v.name}</h3>
      <p className="mt-0.5 text-[11.5px] font-medium text-forest-900/50">{v.specialty}</p>
      <p className="mt-1.5 flex items-center gap-1 text-xs font-bold text-forest-900/80">
        <Star size={12} className="fill-amber-400 text-amber-400" /> {v.rating}
      </p>
      <button
        onClick={() => setFollowing(!following)}
        className={`mt-3 rounded-full text-xs font-bold px-5 py-1.5 transition-colors ${
          following
            ? 'bg-forest-900 text-cream-50'
            : 'ring-1 ring-orange-500 text-orange-600 hover:bg-orange-500 hover:text-cream-50'
        }`}
      >
        {following ? 'Following' : 'Follow'}
      </button>
    </div>
  )
}

export default function Vendors() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-16">
      <div className="flex items-end justify-between mb-7">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-forest-900">Featured Vendors</h2>
          <p className="mt-1.5 text-sm text-forest-900/60 font-medium">Meet the makers, curators and collectors</p>
        </div>
        <a href="#" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 hover:text-orange-500 transition-colors">
          View All Vendors <ArrowRight size={15} />
        </a>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {vendors.map((v) => (
          <VendorCard key={v.name} v={v} />
        ))}

        {/* Become a vendor CTA */}
        <div className="col-span-2 sm:col-span-3 lg:col-span-1 relative rounded-2xl overflow-hidden min-h-52 group">
          <img src={vendorCtaImage} alt="Vendor stall" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-forest-950/75" />
          <div className="relative h-full flex flex-col items-start justify-center p-5">
            <span className="grid place-items-center w-9 h-9 rounded-lg bg-orange-500 text-cream-50 mb-3"><Store size={17} /></span>
            <h3 className="font-display text-cream-50 text-xl font-semibold">Become a Vendor</h3>
            <p className="mt-1 text-cream-50/75 text-xs font-medium">Showcase your products at our next market.</p>
            <a href="#" className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-orange-500 hover:bg-orange-600 text-cream-50 text-xs font-bold px-4 py-2 transition-colors">
              Register Now <ArrowRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
