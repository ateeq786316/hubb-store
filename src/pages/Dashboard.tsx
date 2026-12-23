import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, ClipboardList, LogOut, Plus, X, AlertTriangle,
  TrendingUp, Clock, Truck, CheckCircle2, RotateCcw, ChevronDown, Store, Banknote,
  ArrowUpDown, ArrowUp, ArrowDown, Search, Archive, ArchiveRestore,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import type { Order, OrderStatus, Product, Angle } from '../types'
import { totalStock, onSale } from '../types'
import {
  fetchAllProducts, fetchIsOwner, fetchOrders, updateOrderStatus, createProduct, updateProduct, setOrderArchived, updateSizeStock,
} from '../lib/api'
import { pkr, store, business } from '../config/store'

type Tab = 'overview' | 'products' | 'orders'

const ANGLES: Angle[] = ['front', 'back', 'left', 'right', 'top', 'bottom']

const STATUS_FLOW: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered', 'returned', 'cancelled']
const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: 'bg-bronze-500/15 text-bronze-400 ring-bronze-500/40',
  confirmed: 'bg-blue-500/15 text-blue-400 ring-blue-500/40',
  shipped: 'bg-violet-500/15 text-violet-400 ring-violet-500/40',
  delivered: 'bg-emerald-500/15 text-emerald-400 ring-emerald-500/40',
  returned: 'bg-amber-500/15 text-amber-400 ring-amber-500/40',
  cancelled: 'bg-red-500/15 text-red-400 ring-red-500/40',
}

const inputCls =
  'w-full rounded-xl bg-ink-800 ring-1 ring-ivory-50/15 focus:ring-bronze-500 px-3.5 py-2.5 text-sm font-medium text-ivory-50 placeholder:text-ivory-50/30 outline-none transition-shadow'

const thCls = 'px-4 py-3 text-left text-[10px] font-extrabold uppercase tracking-[0.12em] text-ivory-50/40 whitespace-nowrap'
const tdCls = 'px-4 py-3 text-sm align-middle'

export default function Dashboard() {
  const { user, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const [isOwner, setIsOwner] = useState<boolean | null>(null)
  const [tab, setTab] = useState<Tab>('overview')
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [dataLoading, setDataLoading] = useState(true)

  const reload = async () => {
    const [p, o] = await Promise.all([fetchAllProducts(), fetchOrders()])
    setProducts(p)
    setOrders(o)
    setDataLoading(false)
  }

  useEffect(() => {
    if (!loading && !user) navigate(business.ownerPath, { replace: true })
  }, [user, loading, navigate])

  useEffect(() => {
    if (!user) return
    fetchIsOwner().then((own) => {
      setIsOwner(own)
      if (own) reload()
      else setDataLoading(false)
    })
  }, [user])

  if (loading || isOwner === null) {
    return <div className="min-h-screen grid place-items-center bg-ink-950"><p className="text-ivory-50/50 font-medium">Loading…</p></div>
  }

  if (!isOwner) {
    return (
      <div className="min-h-screen grid place-items-center bg-ink-950 px-6 text-center">
        <div>
          <Store size={40} className="mx-auto text-bronze-400" />
          <h1 className="mt-4 font-display text-3xl text-ivory-50">Owner access only</h1>
          <p className="mt-2 text-sm text-ivory-50/50 max-w-sm">This account isn't linked to the store's vendor profile. Sign in with the owner account.</p>
          <Link to="/" className="mt-6 inline-block rounded-full bg-bronze-500 text-ink-950 font-bold text-sm px-6 py-3">Back to store</Link>
        </div>
      </div>
    )
  }

  const pendingCount = orders.filter((o) => o.status === 'pending' && !o.archived).length

  return (
    <div className="min-h-screen bg-ink-950 flex">
      {/* Sidebar */}
      <aside className="w-16 lg:w-60 shrink-0 border-r border-ivory-50/10 flex flex-col">
        <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-ivory-50/10">
          <Link to="/" className="font-display font-semibold tracking-[0.15em] text-ivory-50 text-sm uppercase hidden lg:block">{store.storeName}</Link>
          <Store size={20} className="text-bronze-400 lg:hidden" />
        </div>
        <nav className="flex-1 py-4 space-y-1 px-2 lg:px-3">
          {([
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'products', label: 'Products', icon: Package },
            { id: 'orders', label: 'Orders', icon: ClipboardList },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ${tab === id ? 'bg-bronze-500 text-ink-950' : 'text-ivory-50/60 hover:bg-ivory-50/5 hover:text-ivory-50'}`}
            >
              <Icon size={17} className="shrink-0" />
              <span className="hidden lg:inline">{label}</span>
              {id === 'orders' && pendingCount > 0 && (
                <span className={`ml-auto hidden lg:grid place-items-center min-w-5 h-5 px-1 rounded-full text-[10px] font-extrabold ${tab === id ? 'bg-ink-950 text-bronze-400' : 'bg-bronze-500 text-ink-950'}`}>
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-2 lg:p-3 border-t border-ivory-50/10 space-y-1">
          <Link to="/" className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-ivory-50/60 hover:bg-ivory-50/5 transition-colors">
            <Store size={17} className="shrink-0" /><span className="hidden lg:inline">View store</span>
          </Link>
          <button onClick={() => signOut()} className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-ivory-50/60 hover:bg-ivory-50/5 transition-colors">
            <LogOut size={17} className="shrink-0" /><span className="hidden lg:inline">Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 px-4 sm:px-8 py-6 overflow-x-hidden">
        {dataLoading ? (
          <p className="text-ivory-50/50 font-medium">Loading store data…</p>
        ) : (
          <>
            {tab === 'overview' && <Overview products={products} orders={orders} onGoOrders={() => setTab('orders')} onGoProducts={() => setTab('products')} />}
            {tab === 'products' && <ProductsPanel products={products} reload={reload} />}
            {tab === 'orders' && <OrdersPanel orders={orders} reload={reload} />}
          </>
        )}
      </main>
    </div>
  )
}

/* ---------------- Overview ---------------- */

function Overview({ products, orders, onGoOrders, onGoProducts }: { products: Product[]; orders: Order[]; onGoOrders: () => void; onGoProducts: () => void }) {
  const stats = useMemo(() => {
    const newOrders = orders.filter((o) => o.status === 'pending')
    const inFlight = orders.filter((o) => o.status === 'confirmed' || o.status === 'shipped')
    const delivered = orders.filter((o) => o.status === 'delivered')
    const returned = orders.filter((o) => o.status === 'returned')
    const revenue = delivered.reduce((s, o) => s + o.total, 0)
    const lowStock = products.filter((p) => { const t = totalStock(p); return p.active && t > 0 && t <= 3 })
    const soldOut = products.filter((p) => p.active && totalStock(p) <= 0)
    const finished = delivered.length + returned.length
    const returnRate = finished > 0 ? Math.round((returned.length / finished) * 100) : 0
    return { newOrders, inFlight, revenue, lowStock, soldOut, returnRate }
  }, [products, orders])

  return (
    <div>
      <h1 className="font-display text-2xl sm:text-3xl text-ivory-50">Store overview</h1>
      <p className="mt-1 text-sm text-ivory-50/50 font-medium">What needs your attention right now</p>

      <div className="mt-6 grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button onClick={onGoOrders} className="text-left rounded-2xl bg-ink-900 ring-1 ring-bronze-500/30 p-5 hover:ring-bronze-500/60 transition-shadow">
          <div className="flex items-center justify-between">
            <Clock size={18} className="text-bronze-400" />
            {stats.newOrders.length > 0 && <span className="text-[10px] font-extrabold uppercase tracking-wider text-bronze-400">Action needed</span>}
          </div>
          <p className="mt-3 font-display text-4xl text-ivory-50">{stats.newOrders.length}</p>
          <p className="mt-1 text-xs font-bold text-ivory-50/50">New orders to confirm &amp; ship</p>
        </button>

        <div className="rounded-2xl bg-ink-900 ring-1 ring-ivory-50/10 p-5">
          <Truck size={18} className="text-violet-400" />
          <p className="mt-3 font-display text-4xl text-ivory-50">{stats.inFlight.length}</p>
          <p className="mt-1 text-xs font-bold text-ivory-50/50">Parcels in transit</p>
        </div>

        <button onClick={onGoProducts} className="text-left rounded-2xl bg-ink-900 ring-1 ring-ivory-50/10 p-5 hover:ring-amber-500/50 transition-shadow">
          <div className="flex items-center justify-between">
            <AlertTriangle size={18} className="text-amber-400" />
            {(stats.lowStock.length + stats.soldOut.length) > 0 && <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">Restock</span>}
          </div>
          <p className="mt-3 font-display text-4xl text-ivory-50">{stats.lowStock.length + stats.soldOut.length}</p>
          <p className="mt-1 text-xs font-bold text-ivory-50/50">
            {stats.soldOut.length} sold out · {stats.lowStock.length} low stock
          </p>
        </button>

        <div className="rounded-2xl bg-ink-900 ring-1 ring-ivory-50/10 p-5">
          <TrendingUp size={18} className="text-emerald-400" />
          <p className="mt-3 font-display text-4xl text-ivory-50">{pkr(stats.revenue)}</p>
          <p className="mt-1 text-xs font-bold text-ivory-50/50">Collected revenue (COD) · return rate {stats.returnRate}%</p>
        </div>
      </div>

      {stats.newOrders.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl text-ivory-50 mb-3">Confirm these orders</h2>
          <div className="space-y-2">
            {stats.newOrders.slice(0, 5).map((o) => (
              <button key={o.id} onClick={onGoOrders} className="w-full flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-ink-900 ring-1 ring-ivory-50/10 px-4 py-3 text-left hover:ring-bronze-500/40 transition-shadow">
                <span className="font-mono text-xs text-bronze-400 font-bold">#{o.id.slice(0, 8)}</span>
                <span className="text-sm font-bold text-ivory-50">{o.customer_name}</span>
                <span className="text-xs font-semibold text-ivory-50/50">{o.customer_city}</span>
                <span className="ml-auto font-display text-lg text-ivory-50">{pkr(o.total)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {stats.lowStock.length + stats.soldOut.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl text-ivory-50 mb-3">Inventory warnings</h2>
          <div className="space-y-2">
            {[...stats.soldOut, ...stats.lowStock].slice(0, 5).map((p) => {
              const t = totalStock(p)
              return (
                <div key={p.id} className="flex items-center gap-3 rounded-xl bg-ink-900 ring-1 ring-ivory-50/10 px-4 py-3">
                  {p.images[0] && <img src={p.images[0].url} alt="" className="w-10 h-10 rounded-lg object-cover" />}
                  <span className="text-sm font-bold text-ivory-50 truncate">{p.name}</span>
                  <span className={`ml-auto text-xs font-extrabold uppercase tracking-wider ${t === 0 ? 'text-red-400' : 'text-amber-400'}`}>
                    {t === 0 ? 'Sold out' : `${t} left`}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {orders.length === 0 && products.length === 0 && (
        <div className="mt-10 rounded-2xl ring-1 ring-ivory-50/10 bg-ink-900 p-10 text-center">
          <Package size={36} className="mx-auto text-bronze-400" />
          <h2 className="mt-4 font-display text-2xl text-ivory-50">Set up your store</h2>
          <p className="mt-2 text-sm text-ivory-50/50 max-w-md mx-auto">Add your first product — remember, all six angle photos are required before it can go live.</p>
          <button onClick={onGoProducts} className="mt-6 rounded-full bg-bronze-500 text-ink-950 font-bold text-sm px-6 py-3">Add first product</button>
        </div>
      )}
    </div>
  )
}

/* ---------------- Products table ---------------- */

type SortKey = 'name' | 'price' | 'stock' | 'category'
type SortDir = 'asc' | 'desc'

function ProductsPanel({ products, reload }: { products: Product[]; reload: () => Promise<void> }) {
  const [adding, setAdding] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [editPrice, setEditPrice] = useState('')
  const [editCompareAt, setEditCompareAt] = useState('')
  const [editSizes, setEditSizes] = useState<{ size: string; stock: string }[]>([])
  const [msg, setMsg] = useState<string | null>(null)
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [query, setQuery] = useState('')
  const [visibility, setVisibility] = useState<'all' | 'live' | 'hidden'>('all')

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const rows = useMemo(() => {
    let list = [...products]
    if (visibility !== 'all') list = list.filter((p) => (visibility === 'live') === p.active)
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
    }
    list.sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1
      if (sortKey === 'price') return (a.price - b.price) * mul
      if (sortKey === 'stock') return (totalStock(a) - totalStock(b)) * mul
      const av = sortKey === 'name' ? a.name : a.category
      const bv = sortKey === 'name' ? b.name : b.category
      return av.localeCompare(bv) * mul
    })
    return list
  }, [products, query, visibility, sortKey, sortDir])

  const startEdit = (p: Product) => {
    setEditId(p.id)
    setEditPrice(String(p.price))
    setEditCompareAt(p.compareAtPrice != null ? String(p.compareAtPrice) : '')
    setEditSizes(p.sizeStock.map((x) => ({ size: x.size, stock: String(x.stock) })))
  }

  const saveEdit = async (id: string) => {
    const priceErr = await updateProduct(id, {
      price: parseInt(editPrice, 10),
      compareAtPrice: editCompareAt.trim() ? parseInt(editCompareAt, 10) : null,
    })
    if (priceErr) { setMsg(`Error: ${priceErr}`); return }
    const sizeErr = await updateSizeStock(id, editSizes.map((x) => ({ size: x.size, stock: parseInt(x.stock, 10) || 0 })))
    setMsg(sizeErr ? `Error: ${sizeErr}` : 'Saved')
    setEditId(null)
    await reload()
  }

  const toggleActive = async (p: Product) => {
    const err = await updateProduct(p.id, { active: !p.active })
    setMsg(err ? `Error: ${err}` : `${p.active ? 'Unlisted' : 'Listed'}: ${p.name}`)
    await reload()
  }

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey !== k ? <ArrowUpDown size={11} className="opacity-40" /> : sortDir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-ivory-50">Products</h1>
          <p className="mt-1 text-sm text-ivory-50/50 font-medium">{products.length} total · stock is tracked per size — click Edit on a row</p>
        </div>
        <button onClick={() => setAdding(true)} className="inline-flex items-center gap-2 rounded-full bg-bronze-500 hover:bg-bronze-400 text-ink-950 font-bold text-sm px-5 py-2.5 transition-colors">
          <Plus size={16} /> Add product
        </button>
      </div>
      {msg && <p className="mt-3 text-xs font-bold text-bronze-400">{msg}</p>}

      {/* Toolbar */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ivory-50/30" />
          <input
            aria-label="Search products"
            className="w-full rounded-full bg-ink-900 ring-1 ring-ivory-50/15 focus:ring-bronze-500 pl-9 pr-4 py-2 text-sm font-medium text-ivory-50 placeholder:text-ivory-50/30 outline-none transition-shadow"
            placeholder="Search name, category, brand…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex rounded-full ring-1 ring-ivory-50/15 overflow-hidden">
          {(['all', 'live', 'hidden'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setVisibility(v)}
              className={`px-4 py-2 text-xs font-bold capitalize transition-colors ${visibility === v ? 'bg-bronze-500 text-ink-950' : 'text-ivory-50/50 hover:bg-ivory-50/5'}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 rounded-2xl ring-1 ring-ivory-50/10 bg-ink-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              <tr className="border-b border-ivory-50/10 bg-ink-800/60">
                <th className={thCls}>
                  <button onClick={() => toggleSort('name')} className="inline-flex items-center gap-1.5 uppercase tracking-[0.12em]">Product <SortIcon k="name" /></button>
                </th>
                <th className={thCls}>
                  <button onClick={() => toggleSort('category')} className="inline-flex items-center gap-1.5 uppercase tracking-[0.12em]">Category <SortIcon k="category" /></button>
                </th>
                <th className={thCls}>Photos</th>
                <th className={`${thCls} text-right`}>
                  <button onClick={() => toggleSort('price')} className="inline-flex items-center gap-1.5 uppercase tracking-[0.12em]">Price <SortIcon k="price" /></button>
                </th>
                <th className={thCls}>Stock per size</th>
                <th className={`${thCls} text-right`}>
                  <button onClick={() => toggleSort('stock')} className="inline-flex items-center gap-1.5 uppercase tracking-[0.12em]">Total <SortIcon k="stock" /></button>
                </th>
                <th className={`${thCls} text-center`}>Status</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const total = totalStock(p)
                const editing = editId === p.id
                return (
                  <tr key={p.id} className="border-b border-ivory-50/5 last:border-0 hover:bg-ivory-50/[0.03] transition-colors align-top">
                    <td className={tdCls}>
                      <div className="flex items-center gap-3 min-w-0">
                        {p.images[0] ? (
                          <img src={p.images[0].url} alt="" className="w-11 h-11 rounded-lg object-cover shrink-0" />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-ink-800 grid place-items-center text-ivory-50/20 shrink-0"><Package size={16} /></div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-ivory-50 truncate max-w-52">{p.name}</p>
                          <p className="text-[11px] font-semibold text-ivory-50/40 truncate">{p.brand}{p.color ? ` · ${p.color}` : ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className={tdCls}>
                      <span className="text-xs font-semibold text-ivory-50/60 whitespace-nowrap">{p.category}</span>
                    </td>
                    <td className={tdCls}>
                      <span className={`text-xs font-extrabold ${p.images.length >= 6 ? 'text-emerald-400' : 'text-red-400'}`}>{p.images.length}/6</span>
                    </td>

                    {/* Price cell */}
                    <td className={`${tdCls} text-right`}>
                      {editing ? (
                        <div className="space-y-1.5">
                          <input aria-label="Sale price" type="number" autoFocus className="w-24 rounded-lg bg-ink-800 ring-1 ring-bronze-500 px-2 py-1.5 text-sm text-ivory-50 outline-none text-right" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
                          <input aria-label="Compare-at price (original — leave empty for no sale)" type="number" placeholder="was ₨?" className="w-24 rounded-lg bg-ink-800 ring-1 ring-ivory-50/20 px-2 py-1.5 text-xs text-ivory-50/70 outline-none text-right placeholder:text-ivory-50/25" value={editCompareAt} onChange={(e) => setEditCompareAt(e.target.value)} title="Compare-at price — fill only to run a sale" />
                        </div>
                      ) : (
                        <button onClick={() => startEdit(p)} className="whitespace-nowrap hover:opacity-80" title="Click to edit">
                          <span className="font-display text-[15px] text-ivory-50">{pkr(p.price)}</span>
                          {onSale(p) && (
                            <span className="block text-[11px] font-semibold text-ivory-50/35 line-through">{pkr(p.compareAtPrice)}</span>
                          )}
                        </button>
                      )}
                    </td>

                    {/* Per-size stock cell */}
                    <td className={tdCls}>
                      {editing ? (
                        <div className="space-y-1">
                          {editSizes.map((x, i) => (
                            <div key={i} className="flex items-center gap-1.5">
                              <input
                                aria-label="Size label"
                                className="w-12 rounded-md bg-ink-800 ring-1 ring-ivory-50/20 px-1.5 py-1 text-[11px] text-ivory-50 outline-none"
                                value={x.size}
                                onChange={(e) => setEditSizes(editSizes.map((y, j) => j === i ? { ...y, size: e.target.value } : y))}
                              />
                              <input
                                aria-label={`Stock for size ${x.size}`}
                                type="number"
                                min="0"
                                className="w-14 rounded-md bg-ink-800 ring-1 ring-bronze-500 px-1.5 py-1 text-[11px] text-ivory-50 outline-none text-right"
                                value={x.stock}
                                onChange={(e) => setEditSizes(editSizes.map((y, j) => j === i ? { ...y, stock: e.target.value } : y))}
                              />
                              <button onClick={() => setEditSizes(editSizes.filter((_, j) => j !== i))} aria-label="Remove size" className="text-ivory-50/30 hover:text-red-400"><X size={12} /></button>
                            </div>
                          ))}
                          <button onClick={() => setEditSizes([...editSizes, { size: '', stock: '0' }])} className="text-[11px] font-bold text-bronze-400 hover:text-bronze-500">+ add size</button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1 max-w-44">
                          {p.sizeStock.map((x) => (
                            <span key={x.size} className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-bold ring-1 ${x.stock === 0 ? 'text-red-400/80 ring-red-500/30 line-through' : x.stock <= 2 ? 'text-amber-400 ring-amber-500/30' : 'text-ivory-50/60 ring-ivory-50/10'}`} title={`Size ${x.size}: ${x.stock} in stock`}>
                              {x.size}·{x.stock}
                            </span>
                          ))}
                          {p.sizeStock.length === 0 && <span className="text-[11px] text-ivory-50/30">—</span>}
                        </div>
                      )}
                    </td>

                    {/* Total stock */}
                    <td className={`${tdCls} text-right`}>
                      <span className={`text-sm font-extrabold whitespace-nowrap ${total === 0 ? 'text-red-400' : total <= 3 ? 'text-amber-400' : 'text-ivory-50/70'}`}>
                        {total === 0 ? 'Out' : total}
                      </span>
                    </td>

                    <td className={`${tdCls} text-center`}>
                      <button
                        onClick={() => toggleActive(p)}
                        className={`rounded-full text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 ring-1 transition-colors ${p.active ? 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/30 hover:bg-emerald-500/20' : 'bg-ink-800 text-ivory-50/40 ring-ivory-50/15 hover:text-ivory-50'}`}
                      >
                        {p.active ? 'Live' : 'Hidden'}
                      </button>
                    </td>
                    <td className={`${tdCls} text-right whitespace-nowrap`}>
                      {editing ? (
                        <span className="inline-flex gap-1.5">
                          <button onClick={() => saveEdit(p.id)} className="rounded-lg bg-bronze-500 text-ink-950 text-xs font-bold px-3 py-1.5">Save</button>
                          <button onClick={() => setEditId(null)} className="rounded-lg ring-1 ring-ivory-50/20 text-ivory-50/60 text-xs font-bold px-3 py-1.5">Cancel</button>
                        </span>
                      ) : (
                        <button
                          onClick={() => startEdit(p)}
                          className="rounded-lg ring-1 ring-ivory-50/15 text-ivory-50/60 hover:text-ivory-50 hover:ring-ivory-50/30 text-xs font-bold px-3 py-1.5 transition-colors"
                        >
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-ivory-50/40 font-medium">
                    {products.length === 0 ? 'No products yet — add your first one.' : 'No products match your search/filter.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {adding && <AddProductModal onClose={() => setAdding(false)} onDone={async (err) => { setMsg(err ? `Error: ${err}` : 'Product published'); setAdding(false); await reload() }} />}
    </div>
  )
}

/** Parse "40:2, 41:3, 42" into size/stock pairs — bare sizes get stock 0. */
function parseSizeStock(input: string): { size: string; stock: number }[] {
  return input.split(',').map((part) => {
    const [size, stock] = part.split(':').map((x) => x.trim())
    return { size: size ?? '', stock: stock ? parseInt(stock, 10) || 0 : 0 }
  }).filter((x) => x.size)
}

function AddProductModal({ onClose, onDone }: { onClose: () => void; onDone: (err: string | null) => void }) {
  const [form, setForm] = useState({ name: '', description: '', category: store.categories[0]?.name ?? '', brand: '', color: '', sizes: '', price: '', compareAt: '', fitNote: '' })
  const [urls, setUrls] = useState<Record<Angle, string>>({ front: '', back: '', left: '', right: '', top: '', bottom: '' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value })

  const submit = async () => {
    const sizeStock = parseSizeStock(form.sizes)
    if (!form.name.trim() || !form.price) {
      setError('Name and price are required')
      return
    }
    if (sizeStock.length === 0) {
      setError('Add at least one size with stock — format: 40:2, 41:3 (size:stock)')
      return
    }
    if (form.compareAt.trim() && parseInt(form.compareAt, 10) <= parseInt(form.price, 10)) {
      setError('Compare-at price must be higher than the sale price — it is the original price before discount')
      return
    }
    const missing = ANGLES.filter((a) => !urls[a].trim())
    if (missing.length) {
      setError(`All six photos required — missing: ${missing.join(', ')}`)
      return
    }
    setBusy(true)
    setError(null)
    const res = await createProduct({
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      brand: form.brand.trim(),
      color: form.color.trim(),
      sizeStock,
      price: parseInt(form.price, 10),
      compareAtPrice: form.compareAt.trim() ? parseInt(form.compareAt, 10) : null,
      fitNote: form.fitNote.trim(),
      images: ANGLES.map((angle) => ({ angle, url: urls[angle] })),
    })
    setBusy(false)
    if (res.error) setError(res.error)
    else onDone(null)
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Add product">
      <div className="absolute inset-0 bg-ink-950/85 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-ink-900 ring-1 ring-ivory-50/10 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-2xl text-ivory-50">New product</h2>
          <button onClick={onClose} aria-label="Close" className="grid place-items-center w-9 h-9 rounded-full text-ivory-50/60 hover:bg-ivory-50/10"><X size={18} /></button>
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-ivory-50/60 mb-1.5">Product name *</label>
            <input className={inputCls} value={form.name} onChange={set('name')} placeholder="Chelsea Boot — Oxblood Leather" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-ivory-50/60 mb-1.5">Description</label>
            <textarea className={inputCls} rows={3} value={form.description} onChange={set('description')} placeholder="Materials, condition, flaws if any…" />
          </div>
          <div>
            <label className="block text-xs font-bold text-ivory-50/60 mb-1.5">Category</label>
            <select className={inputCls} value={form.category} onChange={set('category')}>
              {store.categories.map((c) => <option key={c.name} value={c.name} className="bg-ink-900">{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-ivory-50/60 mb-1.5">Sizes with stock * — size:stock</label>
            <input className={inputCls} value={form.sizes} onChange={set('sizes')} placeholder="40:2, 41:5, 42:3, 43:1" />
            <p className="mt-1 text-[10.5px] font-medium text-ivory-50/35">Each size gets its own stock count — sold-out sizes disable themselves in the shop</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-ivory-50/60 mb-1.5">Brand</label>
            <input className={inputCls} value={form.brand} onChange={set('brand')} placeholder="Handcrafted" />
          </div>
          <div>
            <label className="block text-xs font-bold text-ivory-50/60 mb-1.5">Colour</label>
            <input className={inputCls} value={form.color} onChange={set('color')} placeholder="Oxblood" />
          </div>
          <div>
            <label className="block text-xs font-bold text-ivory-50/60 mb-1.5">Price (PKR) *</label>
            <input className={inputCls} type="number" min="0" value={form.price} onChange={set('price')} placeholder="8500" />
          </div>
          <div>
            <label className="block text-xs font-bold text-ivory-50/60 mb-1.5">Compare-at price — only for sales</label>
            <input className={inputCls} type="number" min="0" value={form.compareAt} onChange={set('compareAt')} placeholder="11000 — leave empty normally" />
            <p className="mt-1 text-[10.5px] font-medium text-ivory-50/35">The original price, shown struck-through. Must be higher than price</p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-ivory-50/60 mb-1.5">Fit note — shown at the size selector</label>
            <input className={inputCls} value={form.fitNote} onChange={set('fitNote')} placeholder="Fits true to size / Runs half a size large / Fits narrow — size up" />
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-bold text-ivory-50/60 mb-1.5">The six required photos — paste image URLs *</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ANGLES.map((a) => (
              <div key={a}>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-ivory-50/40 mb-1">{a}</label>
                <input className={inputCls} value={urls[a]} onChange={(e) => setUrls({ ...urls, [a]: e.target.value })} placeholder="https://…" />
                {urls[a].trim() && (
                  <img src={urls[a]} alt="" className="mt-1.5 aspect-square w-full rounded-lg object-cover ring-1 ring-ivory-50/10" onError={(e) => ((e.target as HTMLImageElement).style.opacity = '0.2')} />
                )}
              </div>
            ))}
          </div>
        </div>

        {error && <p role="alert" className="mt-4 text-xs font-bold text-red-400">{error}</p>}
        <button onClick={submit} disabled={busy} className="mt-6 w-full rounded-full bg-bronze-500 hover:bg-bronze-400 disabled:opacity-50 text-ink-950 font-bold text-sm py-3.5 transition-colors">
          {busy ? 'Publishing…' : 'Publish product'}
        </button>
      </div>
    </div>
  )
}

/* ---------------- Orders table ---------------- */

type OrderFilter = 'all' | 'pending' | 'active' | 'closed' | 'archived'

function OrdersPanel({ orders, reload }: { orders: Order[]; reload: () => Promise<void> }) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [courier, setCourier] = useState('trax')
  const [tracking, setTracking] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [filter, setFilter] = useState<OrderFilter>('all')
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    let list = [...orders]
    if (filter === 'archived') list = list.filter((o) => o.archived)
    else list = list.filter((o) => !o.archived)
    if (filter === 'pending') list = list.filter((o) => o.status === 'pending')
    else if (filter === 'active') list = list.filter((o) => o.status === 'confirmed' || o.status === 'shipped')
    else if (filter === 'closed') list = list.filter((o) => o.status === 'delivered' || o.status === 'returned' || o.status === 'cancelled')
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter((o) =>
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_city.toLowerCase().includes(q) ||
        o.id.toLowerCase().startsWith(q) ||
        o.customer_phone.includes(q),
      )
    }
    return list
  }, [orders, filter, query])

  const counts = useMemo(() => {
    const live = orders.filter((o) => !o.archived)
    return {
      all: live.length,
      pending: live.filter((o) => o.status === 'pending').length,
      active: live.filter((o) => o.status === 'confirmed' || o.status === 'shipped').length,
      closed: live.filter((o) => o.status === 'delivered' || o.status === 'returned' || o.status === 'cancelled').length,
      archived: orders.filter((o) => o.archived).length,
    }
  }, [orders])

  const archive = async (id: string, archived: boolean) => {
    const err = await setOrderArchived(id, archived)
    setMsg(err ? `Error: ${err}` : `Order #${id.slice(0, 8)} ${archived ? 'archived' : 'restored'}`)
    setExpanded(null)
    await reload()
  }

  const setStatus = async (id: string, status: OrderStatus) => {
    const err = await updateOrderStatus(id, status, status === 'shipped' ? courier : undefined, status === 'shipped' ? tracking : undefined)
    setMsg(err ? `Error: ${err}` : `Order #${id.slice(0, 8)} → ${status}`)
    await reload()
  }

  return (
    <div>
      <h1 className="font-display text-2xl sm:text-3xl text-ivory-50">Orders</h1>
      <p className="mt-1 text-sm text-ivory-50/50 font-medium">{orders.length} total · click a row to manage it</p>
      {msg && <p className="mt-3 text-xs font-bold text-bronze-400">{msg}</p>}

      {/* Toolbar */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <div className="flex rounded-full ring-1 ring-ivory-50/15 overflow-hidden">
          {(['all', 'pending', 'active', 'closed', 'archived'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-xs font-bold capitalize transition-colors ${filter === f ? 'bg-bronze-500 text-ink-950' : 'text-ivory-50/50 hover:bg-ivory-50/5'}`}
            >
              {f} <span className="opacity-60">({counts[f]})</span>
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-48 max-w-xs ml-auto">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ivory-50/30" />
          <input
            aria-label="Search orders"
            className="w-full rounded-full bg-ink-900 ring-1 ring-ivory-50/15 focus:ring-bronze-500 pl-9 pr-4 py-2 text-sm font-medium text-ivory-50 placeholder:text-ivory-50/30 outline-none transition-shadow"
            placeholder="Customer, city, phone, order #…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 rounded-2xl ring-1 ring-ivory-50/10 bg-ink-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              <tr className="border-b border-ivory-50/10 bg-ink-800/60">
                <th className={thCls}>Order</th>
                <th className={thCls}>Customer</th>
                <th className={thCls}>City</th>
                <th className={thCls}>Date</th>
                <th className={thCls}>Items</th>
                <th className={`${thCls} text-right`}>Total</th>
                <th className={`${thCls} text-center`}>Status</th>
                <th className={thCls}><span className="sr-only">Expand</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => {
                const open = expanded === o.id
                return (
                  <OrderRows
                    key={o.id}
                    order={o}
                    open={open}
                    onToggle={() => setExpanded(open ? null : o.id)}
                    courier={courier}
                    setCourier={setCourier}
                    tracking={tracking}
                    setTracking={setTracking}
                    setStatus={setStatus}
                    archive={archive}
                  />
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-ivory-50/40 font-medium">
                    {orders.length === 0 ? 'No orders yet.' : 'No orders match your filter/search.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function OrderRows({ order: o, open, onToggle, courier, setCourier, tracking, setTracking, setStatus, archive }: {
  order: Order
  open: boolean
  onToggle: () => void
  courier: string
  setCourier: (v: string) => void
  tracking: string
  setTracking: (v: string) => void
  setStatus: (id: string, status: OrderStatus) => void
  archive: (id: string, archived: boolean) => void
}) {
  const itemCount = o.order_items.reduce((s, i) => s + i.quantity, 0)
  return (
    <>
      <tr onClick={onToggle} className={`cursor-pointer border-b border-ivory-50/5 transition-colors ${open ? 'bg-ivory-50/[0.04]' : 'hover:bg-ivory-50/[0.03]'}`}>
        <td className={tdCls}><span className="font-mono text-xs text-bronze-400 font-bold">#{o.id.slice(0, 8)}</span></td>
        <td className={tdCls}>
          <p className="font-bold text-ivory-50 whitespace-nowrap">{o.customer_name}</p>
          <p className="text-[11px] font-semibold text-ivory-50/40">{o.customer_phone}</p>
        </td>
        <td className={tdCls}><span className="text-xs font-semibold text-ivory-50/60 whitespace-nowrap">{o.customer_city}</span></td>
        <td className={tdCls}>
          <span className="text-xs font-semibold text-ivory-50/60 whitespace-nowrap">
            {new Date(o.created_at).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })}
          </span>
        </td>
        <td className={tdCls}><span className="text-xs font-bold text-ivory-50/60">{itemCount}</span></td>
        <td className={`${tdCls} text-right`}><span className="font-display text-[15px] text-ivory-50 whitespace-nowrap">{pkr(o.total)}</span></td>
        <td className={`${tdCls} text-center`}>
          <span className={`inline-block rounded-full text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 ring-1 whitespace-nowrap ${STATUS_STYLE[o.status]}`}>{o.status}</span>
        </td>
        <td className={`${tdCls} text-right`}>
          <ChevronDown size={15} className={`inline text-ivory-50/40 transition-transform ${open ? 'rotate-180' : ''}`} />
        </td>
      </tr>

      {open && (
        <tr className="border-b border-ivory-50/5">
          <td colSpan={8} className="px-4 sm:px-6 py-5 bg-ink-800/40">
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-ivory-50/40 mb-2">Items</p>
                <table className="w-full text-sm">
                  <tbody>
                    {o.order_items.map((it) => (
                      <tr key={it.id} className="border-b border-ivory-50/5 last:border-0">
                        <td className="py-1.5 font-semibold text-ivory-50/80">{it.product_name}</td>
                        <td className="py-1.5 text-xs font-semibold text-ivory-50/40 whitespace-nowrap">{it.size} × {it.quantity}</td>
                        <td className="py-1.5 text-right font-bold text-ivory-50/70 whitespace-nowrap">{pkr(it.unit_price * it.quantity)}</td>
                      </tr>
                    ))}
                    <tr className="text-xs">
                      <td className="py-1.5 font-semibold text-ivory-50/50">Delivery fee</td>
                      <td />
                      <td className="py-1.5 text-right font-bold text-ivory-50/60">{o.delivery_fee === 0 ? 'FREE' : pkr(o.delivery_fee)}</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 font-bold text-ivory-50">Total (COD)</td>
                      <td />
                      <td className="py-1.5 text-right font-bold text-bronze-400">{pkr(o.total)}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="mt-4 text-[10px] font-extrabold uppercase tracking-wider text-ivory-50/40 mb-1.5">Delivery</p>
                <p className="text-sm font-medium text-ivory-50/70">{o.customer_name} — {o.customer_phone}</p>
                <p className="text-sm font-medium text-ivory-50/70">{o.customer_address}, {o.customer_city}</p>
                {o.tracking_id && <p className="mt-1.5 text-xs font-bold text-violet-400 capitalize">{o.courier}: {o.tracking_id}</p>}
              </div>

              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-ivory-50/40 mb-2">Update status</p>
                {o.status === 'confirmed' && (
                  <div className="flex gap-2 mb-3">
                    <select aria-label="Courier" className="rounded-lg bg-ink-800 ring-1 ring-ivory-50/15 px-2 py-1.5 text-xs font-bold text-ivory-50 outline-none" value={courier} onChange={(e) => setCourier(e.target.value)}>
                      <option value="trax">Trax</option>
                      <option value="indrive">inDrive</option>
                    </select>
                    <input aria-label="Tracking ID" className="flex-1 rounded-lg bg-ink-800 ring-1 ring-ivory-50/15 px-2.5 py-1.5 text-xs font-medium text-ivory-50 placeholder:text-ivory-50/30 outline-none" placeholder="Tracking ID" value={tracking} onChange={(e) => setTracking(e.target.value)} />
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {o.status === 'pending' && (
                    <>
                      <StatusBtn icon={CheckCircle2} label="Confirm order" onClick={() => setStatus(o.id, 'confirmed')} primary />
                      <StatusBtn icon={X} label="Cancel" onClick={() => setStatus(o.id, 'cancelled')} danger />
                    </>
                  )}
                  {o.status === 'confirmed' && <StatusBtn icon={Truck} label="Mark shipped" onClick={() => setStatus(o.id, 'shipped')} primary />}
                  {o.status === 'shipped' && (
                    <>
                      <StatusBtn icon={Banknote} label="Delivered — cash collected" onClick={() => setStatus(o.id, 'delivered')} primary />
                      <StatusBtn icon={RotateCcw} label="Returned by customer" onClick={() => setStatus(o.id, 'returned')} />
                    </>
                  )}
                  {(o.status === 'delivered' || o.status === 'returned' || o.status === 'cancelled') && !o.archived && (
                    <>
                      <p className="text-xs font-semibold text-ivory-50/40 py-1.5">This order is closed.</p>
                      <StatusBtn icon={Archive} label="Archive order" onClick={() => archive(o.id, true)} />
                    </>
                  )}
                  {o.archived && (
                    <StatusBtn icon={ArchiveRestore} label="Restore to orders" onClick={() => archive(o.id, false)} primary />
                  )}
                </div>
                <div className="mt-4 flex gap-1.5">
                  {STATUS_FLOW.slice(0, 5).map((s) => {
                    const idx = STATUS_FLOW.indexOf(o.status)
                    const done = STATUS_FLOW.indexOf(s) <= idx && o.status !== 'cancelled'
                    return <div key={s} className={`h-1 flex-1 rounded-full ${done ? 'bg-bronze-500' : 'bg-ivory-50/10'}`} />
                  })}
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

function StatusBtn({ icon: Icon, label, onClick, primary, danger }: { icon: typeof Truck; label: string; onClick: () => void; primary?: boolean; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full text-xs font-bold px-4 py-2 transition-colors ${
        primary ? 'bg-bronze-500 text-ink-950 hover:bg-bronze-400' : danger ? 'ring-1 ring-red-500/40 text-red-400 hover:bg-red-500/10' : 'ring-1 ring-ivory-50/20 text-ivory-50/70 hover:bg-ivory-50/5'
      }`}
    >
      <Icon size={13} /> {label}
    </button>
  )
}
