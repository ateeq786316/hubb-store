import { supabase } from './supabase'
import type { Product, Order, Angle, OrderStatus } from '../types'

const ANGLE_ORDER: Angle[] = ['front', 'back', 'left', 'right', 'top', 'bottom']

interface DbProduct {
  id: string
  name: string
  description: string
  category: string
  brand: string
  color: string
  price: number
  compare_at_price: number | null
  fit_note: string
  active: boolean
  product_images: { angle: Angle; url: string }[]
  product_sizes: { size: string; stock: number }[]
  vendor_profiles: { shop_name: string } | null
}

function toProduct(row: DbProduct): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    brand: row.brand ?? '',
    color: row.color ?? '',
    sizeStock: (row.product_sizes ?? []).sort((a, b) => a.size.localeCompare(b.size, undefined, { numeric: true })),
    price: row.price,
    compareAtPrice: row.compare_at_price ?? null,
    fitNote: row.fit_note ?? '',
    active: row.active,
    vendorName: row.vendor_profiles?.shop_name,
    images: ANGLE_ORDER.map((angle) => {
      const im = row.product_images.find((i) => i.angle === angle)
      return im ? { angle, url: im.url } : null
    }).filter((i): i is { angle: Angle; url: string } => i !== null),
  }
}

const PRODUCT_SELECT =
  '*, vendor_profiles(shop_name), product_images(angle, url), product_sizes(size, stock)'

/** Public: active products for the storefront. */
export async function fetchProducts(): Promise<Product[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('active', true)
    .order('created_at', { ascending: false })
  if (error) {
    console.error('fetchProducts', error)
    return []
  }
  return (data as unknown as DbProduct[]).map(toProduct)
}

/** Owner: every product including inactive drafts. */
export async function fetchAllProducts(): Promise<Product[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .order('created_at', { ascending: false })
  if (error) {
    console.error('fetchAllProducts', error)
    return []
  }
  return (data as unknown as DbProduct[]).map(toProduct)
}

export interface CheckoutItem {
  product_id: string
  size: string
  quantity: number
}

/** Guest checkout — validates stock and decrements inventory atomically in Postgres. */
export async function placeOrder(
  customer: { name: string; phone: string; address: string; city: string },
  items: CheckoutItem[],
  deliveryFee: number,
): Promise<{ orderId: string | null; error: string | null }> {
  if (!supabase) return { orderId: null, error: 'Store is not connected yet' }
  const { data, error } = await supabase.rpc('place_order', {
    p_customer_name: customer.name,
    p_customer_phone: customer.phone,
    p_customer_address: customer.address,
    p_customer_city: customer.city,
    p_items: items,
    p_delivery_fee: deliveryFee,
  })
  if (error) return { orderId: null, error: error.message }
  return { orderId: (data as { id: string }).id, error: null }
}

// ---------- Owner / dashboard ----------

export async function fetchIsOwner(): Promise<boolean> {
  if (!supabase) return false
  const { data } = await supabase.from('vendor_profiles').select('id').limit(1)
  return (data?.length ?? 0) > 0
}

export async function fetchOrders(): Promise<Order[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false })
  if (error) {
    console.error('fetchOrders', error)
    return []
  }
  return data as Order[]
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  courier?: string,
  trackingId?: string,
): Promise<string | null> {
  if (!supabase) return 'Not connected'
  const { error } = await supabase
    .from('orders')
    .update({
      status,
      courier: courier ?? undefined,
      tracking_id: trackingId ?? undefined,
      updated_at: new Date().toISOString(),
    })
    .eq('id', orderId)
  return error ? error.message : null
}

export async function setOrderArchived(orderId: string, archived: boolean): Promise<string | null> {
  if (!supabase) return 'Not connected'
  const { error } = await supabase
    .from('orders')
    .update({ archived, updated_at: new Date().toISOString() })
    .eq('id', orderId)
  return error ? error.message : null
}

export interface NewProduct {
  name: string
  description: string
  category: string
  brand: string
  color: string
  sizeStock: { size: string; stock: number }[]
  price: number
  compareAtPrice: number | null
  fitNote: string
  images: { angle: Angle; url: string }[]
}

export async function createProduct(input: NewProduct): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Not connected' }

  const { data: vp } = await supabase.from('vendor_profiles').select('id').limit(1).single()
  if (!vp) return { error: 'No vendor profile found for your account' }

  const { data: product, error } = await supabase
    .from('products')
    .insert({
      vendor_id: vp.id,
      name: input.name,
      description: input.description,
      category: input.category,
      brand: input.brand,
      color: input.color,
      price: input.price,
      compare_at_price: input.compareAtPrice,
      fit_note: input.fitNote,
    })
    .select('id')
    .single()
  if (error) return { error: error.message }

  const rows = input.images
    .filter((i) => i.url.trim())
    .map((i) => ({ product_id: product.id, angle: i.angle, url: i.url.trim() }))
  if (rows.length) {
    const { error: imgErr } = await supabase.from('product_images').insert(rows)
    if (imgErr) return { error: imgErr.message }
  }

  const sizeRows = input.sizeStock
    .filter((x) => x.size.trim())
    .map((x) => ({ product_id: product.id, size: x.size.trim(), stock: x.stock }))
  if (sizeRows.length) {
    const { error: szErr } = await supabase.from('product_sizes').insert(sizeRows)
    if (szErr) return { error: szErr.message }
  }

  // enforce the six-photo rule inside Postgres before going live
  const { error: actErr } = await supabase.rpc('activate_product', { p_product: product.id })
  if (actErr) return { error: actErr.message }

  return { error: null }
}

const COLUMN_MAP: Record<string, string> = { compareAtPrice: 'compare_at_price', fitNote: 'fit_note' }

export async function updateProduct(
  id: string,
  patch: Partial<Pick<Product, 'name' | 'price' | 'compareAtPrice' | 'description' | 'active' | 'category' | 'fitNote'>>,
): Promise<string | null> {
  if (!supabase) return 'Not connected'
  const dbPatch: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(patch)) dbPatch[COLUMN_MAP[k] ?? k] = v
  const { error } = await supabase.from('products').update(dbPatch).eq('id', id)
  return error ? error.message : null
}

/** Replace the full per-size inventory of a product (upsert sizes, delete missing ones). */
export async function updateSizeStock(
  productId: string,
  sizeStock: { size: string; stock: number }[],
): Promise<string | null> {
  if (!supabase) return 'Not connected'
  const rows = sizeStock.filter((x) => x.size.trim()).map((x) => ({ product_id: productId, size: x.size.trim(), stock: x.stock }))
  const { error: delErr } = await supabase.from('product_sizes').delete().eq('product_id', productId)
  if (delErr) return delErr.message
  if (rows.length) {
    const { error } = await supabase.from('product_sizes').insert(rows)
    if (error) return error.message
  }
  return null
}
