import { business } from '../config/store'

/** Thin top strip — the highest-visibility real estate in e-commerce, per every competitor audited. */
export default function AnnouncementBar() {
  if (!business.announcement) return null
  return (
    <div className="bg-bronze-500 text-ink-950 text-center text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em] py-2 px-4">
      {business.announcement}
    </div>
  )
}
