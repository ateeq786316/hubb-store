import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { CartItem, Product } from '../types'
import { stockForSize } from '../types'

interface CartState {
  items: CartItem[]
  count: number
  total: number
  isOpen: boolean
  setOpen: (open: boolean) => void
  add: (product: Product, size: string, quantity: number) => void
  remove: (productId: string, size: string) => void
  setQuantity: (productId: string, size: string, quantity: number) => void
  clear: () => void
}

const CartContext = createContext<CartState | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setOpen] = useState(false)

  const add = (product: Product, size: string, quantity: number) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id && i.size === size)
      if (existing) {
        return prev.map((i) =>
          i === existing ? { ...i, quantity: Math.min(i.quantity + quantity, stockForSize(product, size)) } : i,
        )
      }
      return [...prev, { product, size, quantity }]
    })
    setOpen(true)
  }

  const remove = (productId: string, size: string) =>
    setItems((prev) => prev.filter((i) => !(i.product.id === productId && i.size === size)))

  const setQuantity = (productId: string, size: string, quantity: number) => {
    if (quantity <= 0) return remove(productId, size)
    setItems((prev) =>
      prev.map((i) =>
        i.product.id === productId && i.size === size
          ? { ...i, quantity: Math.min(quantity, stockForSize(i.product, i.size)) }
          : i,
      ),
    )
  }

  const clear = () => setItems([])

  const { count, total } = useMemo(
    () => ({
      count: items.reduce((s, i) => s + i.quantity, 0),
      total: items.reduce((s, i) => s + i.quantity * i.product.price, 0),
    }),
    [items],
  )

  return (
    <CartContext.Provider value={{ items, count, total, isOpen, setOpen, add, remove, setQuantity, clear }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
