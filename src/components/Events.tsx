import { CalendarDays, MapPin, Clock, ArrowRight, Recycle } from 'lucide-react'
import { marketImage, greenerImage } from '../data/mockData'

export default function Events() {
  return (
    <section id="events" className="mx-auto max-w-7xl px-4 sm:px-6 pt-16">
      <div className="flex items-end justify-between mb-7">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-forest-900">Upcoming Flea Markets</h2>
          <p className="mt-1.5 text-sm text-forest-900/60 font-medium">Where the community comes alive — in person</p>
        </div>
        <a href="#" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-orange-600 hover:text-orange-500 transition-colors">
          View All Events <ArrowRight size={15} />
        </a>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Big market card */}
        <a href="#" className="group lg:col-span-1 relative rounded-3xl overflow-hidden min-h-72">
          <img src={marketImage} alt="Next market in Lahore" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/25 to-transparent" />
          <div className="absolute bottom-0 p-6">
            <p className="font-display text-cream-50 text-3xl font-semibold leading-tight">Next Market<br />in Lahore!</p>
            <p className="mt-2 text-cream-50/85 text-sm font-semibold">Shop · Explore · Enjoy</p>
          </div>
        </a>

        {/* Details card */}
        <div className="rounded-3xl bg-cream-50 ring-1 ring-forest-900/10 shadow-sm p-7 flex flex-col justify-center">
          <ul className="space-y-4 text-[15px] font-semibold text-forest-900">
            <li className="flex items-center gap-3">
              <span className="grid place-items-center w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600"><CalendarDays size={18} /></span>
              26 – 27 April 2025
            </li>
            <li className="flex items-center gap-3">
              <span className="grid place-items-center w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600"><MapPin size={18} /></span>
              Jinnah Convention Center, Lahore
            </li>
            <li className="flex items-center gap-3">
              <span className="grid place-items-center w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600"><Clock size={18} /></span>
              10:00 AM – 10:00 PM
            </li>
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#" className="inline-flex items-center gap-2 rounded-full bg-orange-500 hover:bg-orange-600 text-cream-50 font-bold text-sm px-6 py-3 transition-colors">
              Register for Event <ArrowRight size={15} />
            </a>
            <a href="#" className="inline-flex items-center gap-2 rounded-full ring-1 ring-forest-900/20 text-forest-900 font-bold text-sm px-6 py-3 hover:bg-forest-900 hover:text-cream-50 transition-colors">
              Book a Stall
            </a>
          </div>
        </div>

        {/* Greener Pakistan card */}
        <div className="relative rounded-3xl overflow-hidden bg-forest-900 min-h-72">
          <img src={greenerImage} alt="Pre-loved tote bag" loading="lazy" className="absolute right-0 bottom-0 h-full w-1/2 object-cover opacity-90" style={{ maskImage: 'linear-gradient(to left, black 55%, transparent)' }} />
          <div className="relative p-7 max-w-[60%]">
            <span className="inline-grid place-items-center w-10 h-10 rounded-xl bg-orange-500 text-cream-50 mb-4"><Recycle size={18} /></span>
            <h3 className="font-display text-cream-50 text-3xl font-semibold leading-tight">A Greener<br />Pakistan</h3>
            <p className="mt-3 text-cream-50/75 text-sm font-medium leading-relaxed">Give pre-loved items a new home.</p>
            <a href="#" className="mt-6 inline-block rounded-full bg-cream-50 text-forest-900 font-bold text-sm px-6 py-3 hover:bg-cream-100 transition-colors">
              Shop Pre-Loved
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
