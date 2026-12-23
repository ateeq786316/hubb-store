import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Store, AlertTriangle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { store } from '../config/store'

/**
 * Owner sign-in — lives at a non-public URL only. Nothing on the storefront
 * links here; the owner bookmarks/shares the address directly.
 * Login-only by design: no signup form, so a stranger who guesses the URL
 * cannot even create an account. And since the dashboard additionally checks
 * the vendor profile, a random account still sees nothing.
 */
export default function OwnerLogin() {
  const { user, signIn, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!loading && user) navigate('/dashboard', { replace: true })
  }, [user, loading, navigate])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const err = await signIn(email, password)
    setBusy(false)
    if (err) setError(err)
    else navigate('/dashboard', { replace: true })
  }

  const inputCls =
    'w-full rounded-xl bg-ink-800 ring-1 ring-ivory-50/15 focus:ring-bronze-500 px-4 py-3 text-sm font-medium text-ivory-50 placeholder:text-ivory-50/30 outline-none transition-shadow'

  return (
    <div className="min-h-screen grid place-items-center bg-ink-950 px-4">
      <div className="w-full max-w-sm rounded-3xl bg-ink-900 ring-1 ring-ivory-50/10 p-7 shadow-2xl">
        <div className="flex items-center gap-2.5 mb-6">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-bronze-500 text-ink-950">
            <Store size={18} strokeWidth={2.2} />
          </span>
          <div>
            <h1 className="font-display text-xl font-semibold text-ivory-50 leading-tight">{store.storeName}</h1>
            <p className="text-xs font-medium text-ivory-50/50">Owner sign-in</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label htmlFor="ol-email" className="block text-xs font-bold text-ivory-50/60 mb-1.5">Email</label>
            <input id="ol-email" type="email" required autoComplete="email" placeholder="owner@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="ol-pass" className="block text-xs font-bold text-ivory-50/60 mb-1.5">Password</label>
            <input id="ol-pass" type="password" required autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
          </div>

          {error && (
            <p role="alert" className="flex items-start gap-1.5 rounded-lg bg-red-500/10 ring-1 ring-red-500/30 px-3 py-2 text-xs font-semibold text-red-400">
              <AlertTriangle size={13} className="mt-0.5 shrink-0" /> {error}
            </p>
          )}

          <button type="submit" disabled={busy} className="w-full rounded-full bg-bronze-500 hover:bg-bronze-400 disabled:opacity-60 text-ink-950 font-bold text-sm py-3 transition-colors">
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
