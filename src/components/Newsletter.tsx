import { Mail, Send } from 'lucide-react'
import { useState } from 'react'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-16 pb-20">
      <div className="rounded-3xl bg-cream-100 ring-1 ring-forest-900/10 px-6 sm:px-10 py-8 flex flex-col lg:flex-row items-center gap-6">
        <div className="flex items-center gap-4 flex-1">
          <span className="hidden sm:grid place-items-center w-12 h-12 rounded-2xl bg-forest-900 text-orange-400 shrink-0">
            <Mail size={22} />
          </span>
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-forest-900">Get the latest updates</h3>
            <p className="text-sm font-medium text-forest-900/60">Be the first to know about upcoming markets, new vendors and exclusive deals.</p>
          </div>
        </div>
        {done ? (
          <p className="font-bold text-forest-800 text-sm bg-cream-50 rounded-full px-6 py-3.5 ring-1 ring-forest-900/10">
            You're subscribed — see you at the next market!
          </p>
        ) : (
          <form
            onSubmit={(e) => { e.preventDefault(); if (email.trim()) setDone(true) }}
            className="flex w-full lg:w-auto items-center gap-2 rounded-full bg-cream-50 p-1.5 ring-1 ring-forest-900/10 shadow-sm"
          >
            <input
              type="email"
              required
              aria-label="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 lg:w-72 bg-transparent px-4 py-2.5 text-sm font-medium placeholder:text-forest-900/40"
            />
            <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-orange-500 hover:bg-orange-600 text-cream-50 font-bold text-sm px-6 py-3 transition-colors">
              Subscribe <Send size={14} />
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
