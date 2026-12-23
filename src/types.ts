export type Angle = 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom'

export interface ProductImage {
  angle: Angle
  url: string
}

export interface SizeStock {
  size: string
  stock: number
}

export interface Product {
  id: string
  name: string
  description: string
  category: string
  brand: string
  color: string
  /** Per-size inventory — a shoe's availability is per size, not per product. */
  sizeStock: SizeStock[]
  price: number
  /** Original price before discount — when higher than price, the product is on sale. */
  compareAtPrice: number | null
  /** e.g. "Fits true to size" / "Runs half a size large" — shown at the size selector. */
  fitNote: string
  active: boolean
  images: ProductImage[]
  vendorName?: string
}

export const totalStock = (p: Product) => p.sizeStock.reduce((s, x) => s + x.stock, 0)
export const stockForSize = (p: Product, size: string) => p.sizeStock.find((x) => x.size === size)?.stock ?? 0
export const onSale = (p: Product) => p.compareAtPrice != null && p.compareAtPrice > p.price

export interface CartItem {
  product: Product
  size: string
  quantity: number
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'returned' | 'cancelled'

export interface OrderItem {
  id: string
  product_id: string | null
  product_name: string
  size: string
  quantity: number
  unit_price: number
}

export interface Order {
  id: string
  customer_name: string
  customer_phone: string
  customer_address: string
  customer_city: string
  total: number
  delivery_fee: number
  archived: boolean
  status: OrderStatus
  courier: 'trax' | 'indrive' | null
  tracking_id: string | null
  note: string
  created_at: string
  order_items: OrderItem[]
}
