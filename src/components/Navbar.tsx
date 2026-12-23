import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Menu, X, Search } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { store } from '../config/store'

/**
 * Customer-facing navbar — deliberately zero owner/auth UI here.
 * The owner signs in via the hidden URL only (business.ownerPath).
 */
export default function Navbar({ search, onSearch }: { search: string; onSearch: (q: string) => void }) {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { count, setOpen: setCartOpen } = useCart()

  const links = [
    { label: 'Shop', href: '/#shop' },
    { label: 'Categories', href: '/#categories' },
    { label: 'New Arrivals', href: '/#shop' },
    { label: 'About', href: '/#about' },
  ]

  return (
    <header className="sticky top-0 z-50 bg-ink-950/90 backdrop-blur-md border-b border-ivory-50/10">
      <nav className="mx-auto max-w-7xl flex items-center justify-between gap-4 px-4 sm:px-6 h-16">
        <Link to="/" className="font-display font-semibold text-lg tracking-[0.18em] text-ivory-50 uppercase">
          {store.storeName}
        </Link>

        <ul className="hidden lg:flex items-center gap-8 text-[13px] font-semibold tracking-wide text-ivory-50/70">
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} className="hover:text-bronze-400 transition-colors uppercase">{l.label}</a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => {
              setSearchOpen(!searchOpen)
              if (searchOpen) onSearch('')
              else document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
            }}
            aria-label="Search products"
            className={`grid place-items-center w-9 h-9 rounded-full transition-colors ${searchOpen || search ? 'text-bronze-400 bg-ivory-50/5' : 'text-ivory-50/70 hover:text-ivory-50 hover:bg-ivory-50/5'}`}
          >
            <Search size={18} />
          </button>
          <button aria-label="Wishlist" className="hidden sm:grid place-items-center w-9 h-9 rounded-full text-ivory-50/70 hover:text-ivory-50 hover:bg-ivory-50/5 transition-colors">
            <Heart size={18} />
          </button>
          <button
            onClick={() => setCartOpen(true)}
            aria-label={`Cart, ${count} items`}
            className="relative grid place-items-center w-9 h-9 rounded-full text-ivory-50/70 hover:text-ivory-50 hover:bg-ivory-50/5 transition-colors"
          >
            <ShoppingBag size={18} />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid place-items-center min-w-4.5 h-4.5 px-1 rounded-full bg-bronze-500 text-ink-950 text-[10px] font-extrabold">
                {count}
              </span>
            )}
          </button>
          <button onClick={() => setOpen(!open)} aria-label="Menu" className="lg:hidden grid place-items-center w-9 h-9 text-ivory-50">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
      {searchOpen && (
        <div className="border-t border-ivory-50/10 px-4 sm:px-6 py-3">
          <div className="mx-auto max-w-2xl relative">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ivory-50/30" />
            <input
              autoFocus
              aria-label="Search products"
              placeholder="Search boots, sneakers, categories…"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              className="w-full rounded-full bg-ink-900 ring-1 ring-ivory-50/15 focus:ring-bronze-500 pl-11 pr-10 py-2.5 text-sm font-medium text-ivory-50 placeholder:text-ivory-50/30 outline-none transition-shadow"
            />
            {search && (
              <button onClick={() => onSearch('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory-50/40 hover:text-ivory-50">
                <X size={15} />
              </button>
            )}
          </div>
        </div>
      )}
      {open && (
        <ul className="lg:hidden border-t border-ivory-50/10 bg-ink-950 px-6 py-4 space-y-3 text-sm font-semibold text-ivory-50/80">
          {links.map((l) => (
            <li key={l.label}><a href={l.href} onClick={() => setOpen(false)} className="block py-1">{l.label}</a></li>
          ))}
        </ul>
      )}
    </header>
  )
}
