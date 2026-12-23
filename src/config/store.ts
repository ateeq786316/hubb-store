/**
 * Store configuration — this is what makes the template re-themeable.
 * One owner, one vertical. To deploy this same codebase as a JACKETS store
 * (long coats, jackets, coats…) instead of a shoes store, change
 * ACTIVE_VERTICAL to 'jackets' — catalog, categories, hero and copy follow.
 */

export interface Vertical {
  storeName: string
  tagline: string
  heroTitle: string
  heroAccent: string
  heroSubtitle: string
  heroImage: string
  categories: { name: string; image: string }[]
}

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const VERTICALS: Record<string, Vertical> = {
  shoes: {
    storeName: 'SOLE & SONS',
    tagline: 'Premium footwear, honestly priced',
    heroTitle: 'Walk in',
    heroAccent: 'Character.',
    heroSubtitle:
      'Chelsea boots, long boots, sneakers and formals — every pair photographed from all six angles. Cash on delivery, across Pakistan.',
    heroImage: img('photo-1608256246200-53e635b5b65f', 1920),
    categories: [
      { name: 'Chelsea Boots', image: img('photo-1608256246200-53e635b5b65f', 500) },
      { name: 'Long Boots', image: img('photo-1520639888713-7851133b1ed0', 500) },
      { name: 'Sneakers', image: img('photo-1789520482092-bf7a66ef8281', 500) },
      { name: 'High Tops', image: img('photo-1512374382149-233c42b6a83b', 500) },
      { name: 'Formal Shoes', image: img('photo-1449505278894-297fdb3edbc1', 500) },
      { name: 'Heels', image: img('photo-1543163521-1bf539c55dd2', 500) },
    ],
  },
  jackets: {
    storeName: 'NORTHLINE',
    tagline: 'Outerwear that outlives trends',
    heroTitle: 'Wear the',
    heroAccent: 'Season.',
    heroSubtitle:
      'Long coats, biker jackets, bombers and dusters — every piece photographed from all six angles. Cash on delivery, across Pakistan.',
    heroImage: img('photo-1551028719-00167b16eac5', 1920),
    categories: [
      { name: 'Long Coats', image: img('photo-1544441893-675973e31985', 500) },
      { name: 'Biker Jackets', image: img('photo-1551028719-00167b16eac5', 500) },
      { name: 'Bombers', image: img('photo-1591047139829-d91aecb6caea', 500) },
      { name: 'Coats', image: img('photo-1520975954732-35dd22299614', 500) },
    ],
  },
  hubb: {
    storeName: 'HUBB · حب',
    tagline: 'Leather footwear & bags — Liberty Market, Lahore',
    heroTitle: 'Shoes you',
    heroAccent: 'will love.',
    heroSubtitle:
      'Boots, formals, sneakers and bags — every pair photographed from all six angles, inspected at your doorstep, cash on delivery. From our shop in Liberty Market to your door.',
    heroImage: img('photo-1608256246200-53e635b5b65f', 1920),
    categories: [
      { name: 'Boots', image: img('photo-1608256246200-53e635b5b65f', 500) },
      { name: 'Formal Shoes', image: img('photo-1449505278894-297fdb3edbc1', 500) },
      { name: 'Sneakers', image: img('photo-1789520482092-bf7a66ef8281', 500) },
      { name: 'High Tops', image: img('photo-1512374382149-233c42b6a83b', 500) },
      { name: 'Loafers', image: img('photo-1616406432452-07bc5938759d', 500) },
    ],
    // Verified spares for when HUBB's real inventory expands:
    //   Bags    -> photo-1548036328-c9fa89d128fa (black quilted leather bag, dark)
  },
}

/** Physical store details — shown in the footer for brick-and-mortar pitches. */
export const physicalStore = {
  address: 'Shop #2, Block 4C-2, 3 Market, Liberty Market, Gulberg III, Lahore',
  hours: 'Mon–Thu 12–10 PM · Fri–Sat 2–10 PM · Sun 12–10 PM',
  mapsUrl: 'https://maps.app.goo.gl/5UwujZs13C2ppcxb9',
}

/** The one line an owner changes to re-theme the entire store. */
export const ACTIVE_VERTICAL = 'hubb'

export const store = VERTICALS[ACTIVE_VERTICAL]

export const pkr = (n: number | null | undefined) => `PKR ${(n ?? 0).toLocaleString('en-PK')}`

/** Business rules — the owner edits these. */
export const business = {
  /** Flat courier fee added to every order… */
  deliveryFee: 250,
  /** …unless the cart subtotal reaches this amount (free-delivery upsell lever). */
  freeDeliveryAbove: 10000,
  /** Shown to customers as the delivery promise. */
  deliveryPromise: 'Delivered in 2–4 working days',
  /** Cities the store delivers to — enforced inside Postgres too. */
  deliveryCities: ['Lahore'],
  /** Top announcement strip — empty string hides it. */
  announcement: 'Big discounts are live — cash on delivery, Lahore',
  /** Hidden owner-login URL — nothing on the storefront links here. Change it to anything unguessable. */
  ownerPath: '/owner',
  /** WhatsApp contact (international format, no +). Floating button hides when empty. */
  whatsapp: '923335944744',
}

export function deliveryFeeFor(subtotal: number): number {
  return subtotal >= business.freeDeliveryAbove ? 0 : business.deliveryFee
}
