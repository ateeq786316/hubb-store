export type Angle = 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom' | 'detail'

export interface ProductImage {
  angle: Angle
  url: string
}

export type Condition = 'Like New' | 'Gently Used' | 'Well Loved'

export interface Category {
  name: string
  image: string
  count: string
}

export interface Bid {
  bidder: string
  amount: number
  time: string
}

export interface Product {
  /** number for mock data, uuid string when loaded from Supabase */
  id: number | string
  name: string
  vendor: string
  rating: number
  reviews: number
  category: string
  size: string
  brand: string
  color: string
  condition: Condition
  flaws: string[]
  description: string
  images: ProductImage[]
  tag?: string
  /** Auction fields — buyer bids, no payment until item is received */
  startBid: number
  currentBid: number
  bidCount: number
  endsInHours: number
  history: Bid[]
}

export interface Vendor {
  name: string
  rating: number
  avatar: string
  specialty: string
}

export const pkr = (n: number) => `PKR ${n.toLocaleString('en-PK')}`

const img = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

/* Verified images — each product lists every angle a vendor must upload:
   front, back, left side, right side, top and bottom, so nothing is hidden. */
const PHOTOS = {
  leatherJacketFlat: 'photo-1551028719-00167b16eac5',   // black leather biker jacket, flat lay front
  leatherJacketWorn: 'photo-1520975954732-35dd22299614', // black leather jacket worn
  bomberHanger: 'photo-1591047139829-d91aecb6caea',      // tan bomber jacket on hanger, front
  shirtHangerBlue: 'photo-1596755094514-f87e34085b2c',   // blue patterned shirt on hanger, front
  shirtsFolded: 'photo-1602810318383-e386cc2a3ccf',      // folded shirts, top-down
  shirtWornLight: 'photo-1588359348347-9bc6cbbb689e',    // light blue dress shirt, worn
  shirtWornBlue: 'photo-1620012253295-c15cc3e65df4',     // blue dress shirt, worn
  teeGraphic: 'photo-1576566588028-4147f3842f27',        // beige graphic tee, front
  teeBlackHanger: 'photo-1618354691373-d851c5c3a990',    // black tee on hanger, front
  teeBlackWorn: 'photo-1503342217505-b0a15ec3261c',      // black tee, worn
  teeWhiteFlat: 'photo-1521572163474-6864f9cf17ab',      // white tee, flat lay
  jeansFlatDark: 'photo-1624378439575-d8705ad7ae80',     // dark navy jeans, flat lay front
  jeansFolded: 'photo-1541099649105-f69ad21f3246',       // folded jeans stack
  pantsWornSide: 'photo-1584865288642-42078afe6942',     // black pants worn, side
  pantsPinkWorn: 'photo-1594633312681-425c7b97ccd1',     // pink cargo pants, worn front
  outfitFlatJeans: 'photo-1544441893-675973e31985',      // top-down flat lay: jeans, tee, sneakers
  outfitFlatBed: 'photo-1556905055-8f358a7a47b2',        // top-down flat lay: jeans, beanie
  sweatOrangeWorn: 'photo-1578587018452-892bacefd3f2',   // orange sweatshirt, worn
  sweatWhiteFlat: 'photo-1620799140408-edc6dcb6d633',    // white sweatshirt flat lay, top-down
  af1TanSide: 'photo-1549298916-b41d501d3772',           // tan Nike AF1, side
  af1WhiteTop: 'photo-1600269452121-4f2416e55c28',       // white Nike AF1, top angle
  af1Pastel: 'photo-1595950653106-6c9ebd614d3a',         // pastel Nike AF1 pair
  airMaxSide: 'photo-1600185365483-26d7a4cc7519',        // white/orange Air Max, side
  nikeRed: 'photo-1542291026-7eec264c27ff',              // red Nike, side
  sneakerColorful: 'photo-1560769629-975ec94e6a86',      // colorful sneakers pair
  sneakerStreet: 'photo-1595341888016-a392ef81b7de',     // sneaker side profile, street
  pumaWhite: 'photo-1608231387042-66d1773070a5',         // white Puma, floating side
  nikeNeon: 'photo-1606107557195-0e29a4b5b4aa',          // neon green Nike runner, side
  jordansRed: 'photo-1552346154-21d32810aba3',           // red/black Jordans on court
  heelsFloral: 'photo-1543163521-1bf539c55dd2',          // floral heels pair
  rackShirts: 'photo-1578932750294-f5075e85f44a',        // clothing rack of shirts
  teesHangers: 'photo-1523381210434-271e8be1f52b',       // tees on wooden hangers
  clothingRack: 'photo-1441986300917-64674bd600d8',      // clothing rack in store
}

export const categories: Category[] = [
  { name: 'Jackets & Coats', image: img(PHOTOS.bomberHanger, 500), count: '85+ items' },
  { name: 'Pants & Jeans', image: img(PHOTOS.jeansFlatDark, 500), count: '140+ items' },
  { name: 'Shirts', image: img(PHOTOS.shirtHangerBlue, 500), count: '110+ items' },
  { name: 'T-Shirts', image: img(PHOTOS.teesHangers, 500), count: '160+ items' },
  { name: 'Sneakers', image: img(PHOTOS.jordansRed, 500), count: '90+ items' },
  { name: 'Sweatshirts', image: img(PHOTOS.sweatWhiteFlat, 500), count: '60+ items' },
  { name: 'Heels & Formals', image: img(PHOTOS.heelsFloral, 500), count: '45+ items' },
]

const gallery = (front: string, back: string, left: string, right: string, top: string, bottom: string): ProductImage[] => [
  { angle: 'front', url: img(front, 900) },
  { angle: 'back', url: img(back, 900) },
  { angle: 'left', url: img(left, 900) },
  { angle: 'right', url: img(right, 900) },
  { angle: 'top', url: img(top, 900) },
  { angle: 'bottom', url: img(bottom, 900) },
]

const hist = (amount: number, bidder: string, time: string): Bid => ({ amount, bidder, time })

export const products: Record<'trending' | 'best' | 'new', Product[]> = {
  trending: [
    {
      id: 1, name: 'Vintage Leather Biker Jacket', vendor: '@VintageVault', rating: 4.8, reviews: 124,
      category: 'Jackets & Coats', size: 'M', brand: 'Unbranded', color: 'Black', condition: 'Gently Used', tag: 'Hot',
      flaws: ['Light scuffing on left cuff', 'Zipper pull slightly tarnished'],
      description: 'Classic genuine leather biker jacket from the 90s. Thick hide, quilted lining, all zippers working. Broken in beautifully — no cracks in the leather.',
      images: gallery(PHOTOS.leatherJacketFlat, PHOTOS.leatherJacketWorn, PHOTOS.leatherJacketFlat, PHOTOS.leatherJacketWorn, PHOTOS.leatherJacketFlat, PHOTOS.leatherJacketFlat),
      startBid: 2500, currentBid: 4100, bidCount: 14, endsInHours: 6,
      history: [hist(4100, '@denim_lvr', '2h ago'), hist(3900, '@sara_thrift', '4h ago'), hist(3500, '@kamran.pk', '7h ago'), hist(3000, '@maria_b', '1d ago'), hist(2500, '@stylequest', '1d ago')],
    },
    {
      id: 2, name: 'Nike Air Force 1 — Tan', vendor: '@SneakerHub', rating: 4.6, reviews: 102,
      category: 'Sneakers', size: 'UK 9', brand: 'Nike', color: 'Tan / White', condition: 'Gently Used',
      flaws: ['Minor creasing on toe box', 'Small scuff on right heel sole'],
      description: 'Worn less than 20 times. Uppers clean, soles have 90% life left. Original box not included.',
      images: gallery(PHOTOS.af1TanSide, PHOTOS.af1WhiteTop, PHOTOS.af1TanSide, PHOTOS.af1WhiteTop, PHOTOS.af1WhiteTop, PHOTOS.af1TanSide),
      startBid: 3000, currentBid: 5200, bidCount: 9, endsInHours: 22,
      history: [hist(5200, '@kicks_ali', '1h ago'), hist(5000, '@tread.pk', '5h ago'), hist(4500, '@shoe_hunter', '9h ago'), hist(3800, '@urbankicks', '1d ago'), hist(3000, '@fit_guy_lhr', '2d ago')],
    },
    {
      id: 3, name: 'Navy Slim-Fit Jeans', vendor: '@DenimDen', rating: 4.7, reviews: 89,
      category: 'Pants & Jeans', size: '32W / 30L', brand: 'Denizen', color: 'Navy', condition: 'Like New',
      flaws: [],
      description: 'Dark navy slim jeans, practically new — worn twice. No fading, no fraying at hems. Stretch denim, very comfortable.',
      images: gallery(PHOTOS.jeansFlatDark, PHOTOS.jeansFolded, PHOTOS.pantsWornSide, PHOTOS.jeansFlatDark, PHOTOS.outfitFlatJeans, PHOTOS.jeansFlatDark),
      startBid: 700, currentBid: 1100, bidCount: 11, endsInHours: 48,
      history: [hist(1100, '@denim_head', '3h ago'), hist(1000, '@khadija_wears', '8h ago'), hist(900, '@denim_den_fan', '1d ago'), hist(800, '@minaj_style', '2d ago'), hist(700, '@urban_denim', '3d ago')],
    },
    {
      id: 4, name: 'Retro Graphic Tee', vendor: '@StyleDistrict', rating: 4.9, reviews: 67,
      category: 'T-Shirts', size: 'L', brand: 'Vintage', color: 'Beige', condition: 'Well Loved',
      flaws: ['Print slightly cracked (vintage look)', 'Tiny mark near hem — see back photo'],
      description: 'Soft single-stitch style graphic tee with a perfectly faded print. The cracking is part of the charm. 100% cotton.',
      images: gallery(PHOTOS.teeGraphic, PHOTOS.teeBlackHanger, PHOTOS.teeGraphic, PHOTOS.teeBlackHanger, PHOTOS.teeWhiteFlat, PHOTOS.teeGraphic),
      startBid: 400, currentBid: 650, bidCount: 17, endsInHours: 12,
      history: [hist(650, '@print_lover', '40m ago'), hist(600, '@vintage.kate', '3h ago'), hist(550, '@tee_hunter', '6h ago'), hist(500, '@graffiti_fan', '1d ago'), hist(450, '@retro_dad', '2d ago'), hist(400, '@thrift.bae', '2d ago')],
    },
    {
      id: 5, name: 'Air Max — White / Orange', vendor: '@SneakerHub', rating: 4.8, reviews: 76,
      category: 'Sneakers', size: 'UK 8', brand: 'Nike', color: 'White / Orange', condition: 'Like New',
      flaws: ['Light dust on sole — cleaned before shipping'],
      description: 'Air Max in a rare colourway. Air unit intact, no yellowing, mesh is bright white. Worn indoors only.',
      images: gallery(PHOTOS.airMaxSide, PHOTOS.nikeRed, PHOTOS.airMaxSide, PHOTOS.nikeRed, PHOTOS.af1WhiteTop, PHOTOS.airMaxSide),
      startBid: 3500, currentBid: 6100, bidCount: 8, endsInHours: 30,
      history: [hist(6100, '@max.head', '50m ago'), hist(5800, '@sole_scout', '4h ago'), hist(5000, '@knicks.pk', '12h ago'), hist(4200, '@retro_kicks', '1d ago'), hist(3500, '@sneaker_dad', '2d ago')],
    },
  ],
  best: [
    {
      id: 6, name: 'Tan Bomber Jacket', vendor: '@VintageVault', rating: 4.9, reviews: 143,
      category: 'Jackets & Coats', size: 'L', brand: 'Zara', color: 'Tan', condition: 'Gently Used', tag: 'Top Rated',
      flaws: ['One loose thread inside pocket'],
      description: 'Lightweight bomber in a warm tan shade. Ribbed cuffs and hem in perfect shape. Water-resistant shell.',
      images: gallery(PHOTOS.bomberHanger, PHOTOS.bomberHanger, PHOTOS.bomberHanger, PHOTOS.bomberHanger, PHOTOS.outfitFlatBed, PHOTOS.bomberHanger),
      startBid: 1800, currentBid: 2800, bidCount: 19, endsInHours: 4,
      history: [hist(2800, '@bomber_fan', '20m ago'), hist(2600, '@jacket_junkie', '1h ago'), hist(2400, '@tan.vibes', '3h ago'), hist(2100, '@street.wear.pk', '8h ago'), hist(1900, '@bomber_dan', '1d ago'), hist(1800, '@khaki.kid', '2d ago')],
    },
    {
      id: 7, name: 'Red / Black Jordan 1s', vendor: '@SneakerHub', rating: 4.8, reviews: 98,
      category: 'Sneakers', size: 'UK 10', brand: 'Jordan', color: 'Red / Black', condition: 'Well Loved',
      flaws: ['Crease across toe box', 'Drag on outer heel — visible in bottom photo', 'Left lace replaced'],
      description: 'Iconic bred colourway with honest wear. Priced accordingly — perfect beater pair or restoration project.',
      images: gallery(PHOTOS.jordansRed, PHOTOS.jordansRed, PHOTOS.sneakerStreet, PHOTOS.jordansRed, PHOTOS.jordansRed, PHOTOS.sneakerStreet),
      startBid: 5000, currentBid: 8300, bidCount: 23, endsInHours: 16,
      history: [hist(8300, '@bred_hunter', '15m ago'), hist(8000, '@jumpman.pk', '2h ago'), hist(7500, '@kicks_ali', '5h ago'), hist(7000, '@sole_scout', '9h ago'), hist(6000, '@court.kid', '1d ago'), hist(5000, '@retro_kicks', '1d ago')],
    },
    {
      id: 8, name: 'Chambray Button-Up Shirt', vendor: '@ThriftThreads', rating: 4.7, reviews: 81,
      category: 'Shirts', size: 'M', brand: 'Uniworth', color: 'Blue', condition: 'Gently Used',
      flaws: [],
      description: 'Breathable chambray shirt with a subtle micro-print. Buttons all intact, collar crisp. Great for office or casual.',
      images: gallery(PHOTOS.shirtHangerBlue, PHOTOS.shirtWornBlue, PHOTOS.shirtHangerBlue, PHOTOS.shirtWornLight, PHOTOS.shirtsFolded, PHOTOS.shirtHangerBlue),
      startBid: 600, currentBid: 950, bidCount: 6, endsInHours: 55,
      history: [hist(950, '@office_thrift', '6h ago'), hist(850, '@chambray.fan', '10h ago'), hist(750, '@shirt_seller', '1d ago'), hist(650, '@weekend.vibes', '2d ago'), hist(600, '@daily_wear', '2d ago')],
    },
    {
      id: 9, name: 'Pink Cargo Pants', vendor: '@StyleDistrict', rating: 4.8, reviews: 64,
      category: 'Pants & Jeans', size: 'S', brand: 'H&M', color: 'Dusty Pink', condition: 'Like New',
      flaws: [],
      description: 'Trendy cargo joggers with deep pockets. Elastic ankle cuffs. Worn once for a shoot — as good as new.',
      images: gallery(PHOTOS.pantsPinkWorn, PHOTOS.pantsPinkWorn, PHOTOS.pantsWornSide, PHOTOS.pantsPinkWorn, PHOTOS.outfitFlatJeans, PHOTOS.pantsPinkWorn),
      startBid: 800, currentBid: 1200, bidCount: 13, endsInHours: 19,
      history: [hist(1200, '@cargo_cult', '1h ago'), hist(1100, '@pink.is.the', '4h ago'), hist(1000, '@jogger.hub', '7h ago'), hist(900, '@y2k.vibes', '1d ago'), hist(800, '@dusty.rose', '1d ago')],
    },
    {
      id: 10, name: 'Black Essential Tee', vendor: '@ThriftThreads', rating: 4.6, reviews: 92,
      category: 'T-Shirts', size: 'M', brand: 'Uniqlo', color: 'Black', condition: 'Gently Used',
      flaws: ['Slight fading — visible in sunlight'],
      description: 'Heavyweight black tee, boxy fit. No pilling, collar holds shape. A wardrobe staple at a steal.',
      images: gallery(PHOTOS.teeBlackHanger, PHOTOS.teeBlackWorn, PHOTOS.teeBlackHanger, PHOTOS.teeBlackWorn, PHOTOS.teeWhiteFlat, PHOTOS.teeBlackHanger),
      startBid: 300, currentBid: 480, bidCount: 21, endsInHours: 9,
      history: [hist(480, '@black.tee.fan', '10m ago'), hist(450, '@basics_only', '2h ago'), hist(420, '@dark_mode', '5h ago'), hist(380, '@wardrobe.wiz', '1d ago'), hist(340, '@tee.stack', '2d ago'), hist(300, '@mono_chrome', '3d ago')],
    },
  ],
  new: [
    {
      id: 11, name: 'Neon Runner — Nike', vendor: '@SneakerHub', rating: 4.7, reviews: 38,
      category: 'Sneakers', size: 'UK 7', brand: 'Nike', color: 'Neon Green', condition: 'Like New', tag: 'New',
      flaws: [],
      description: 'Lightweight training shoe, grip like new. Barely used — outsole pattern fully intact. Great for gym or running.',
      images: gallery(PHOTOS.nikeNeon, PHOTOS.nikeNeon, PHOTOS.nikeNeon, PHOTOS.nikeNeon, PHOTOS.af1WhiteTop, PHOTOS.nikeNeon),
      startBid: 2800, currentBid: 2800, bidCount: 3, endsInHours: 40,
      history: [hist(2800, '@gym_rat.pk', '2h ago'), hist(2600, '@neon_fan', '6h ago'), hist(2400, '@runner.ram', '1d ago')],
    },
    {
      id: 12, name: 'White Puma Classic', vendor: '@KicksLahore', rating: 4.5, reviews: 21,
      category: 'Sneakers', size: 'UK 8.5', brand: 'Puma', color: 'White', condition: 'Gently Used',
      flaws: ['Minor scuff on right toe — see close-up'],
      description: 'Clean white court sneaker. Leather upper polished, insoles replaced with fresh ones.',
      images: gallery(PHOTOS.pumaWhite, PHOTOS.pumaWhite, PHOTOS.pumaWhite, PHOTOS.pumaWhite, PHOTOS.af1WhiteTop, PHOTOS.pumaWhite),
      startBid: 2200, currentBid: 2600, bidCount: 5, endsInHours: 62,
      history: [hist(2600, '@puma.fan.pk', '3h ago'), hist(2400, '@white.kicks', '8h ago'), hist(2300, '@court.side', '1d ago'), hist(2200, '@classic.carl', '2d ago')],
    },
    {
      id: 13, name: 'Orange Crewneck Sweatshirt', vendor: '@StyleDistrict', rating: 4.9, reviews: 45,
      category: 'Sweatshirts', size: 'XL', brand: 'Unbranded', color: 'Orange', condition: 'Gently Used',
      flaws: [],
      description: 'Bold orange crewneck, fleece-lined and warm. Oversized fit, no stains or fading. Perfect for winter layering.',
      images: gallery(PHOTOS.sweatOrangeWorn, PHOTOS.sweatOrangeWorn, PHOTOS.sweatOrangeWorn, PHOTOS.sweatOrangeWorn, PHOTOS.sweatWhiteFlat, PHOTOS.sweatOrangeWorn),
      startBid: 900, currentBid: 1400, bidCount: 7, endsInHours: 28,
      history: [hist(1400, '@orange.you.glad', '1h ago'), hist(1300, '@cosy.vibes', '5h ago'), hist(1100, '@fleece.fan', '11h ago'), hist(1000, '@winter.is', '1d ago'), hist(900, '@layer.up', '2d ago')],
    },
    {
      id: 14, name: 'Colorblock Retro Sneakers', vendor: '@KicksLahore', rating: 4.6, reviews: 29,
      category: 'Sneakers', size: 'UK 9', brand: 'Fila', color: 'Multi', condition: 'Well Loved',
      flaws: ['Color transfer on left lace', 'Midsole yellowing — see side photos'],
      description: '90s-style chunky sneaker in a wild colourway. Structurally solid, cosmetically worn — priced to move.',
      images: gallery(PHOTOS.sneakerColorful, PHOTOS.sneakerColorful, PHOTOS.sneakerStreet, PHOTOS.sneakerColorful, PHOTOS.sneakerColorful, PHOTOS.sneakerStreet),
      startBid: 2400, currentBid: 3100, bidCount: 10, endsInHours: 33,
      history: [hist(3100, '@fila_fan', '2h ago'), hist(2900, '@chunky.sole', '7h ago'), hist(2700, '@retro_run', '14h ago'), hist(2500, '@color.pop', '1d ago'), hist(2400, '@y2k.central', '2d ago')],
    },
    {
      id: 15, name: 'Floral Block Heels', vendor: '@HerCloset', rating: 4.8, reviews: 17,
      category: 'Heels & Formals', size: 'EU 38', brand: 'Stylo', color: 'Floral Blue', condition: 'Like New',
      flaws: [],
      description: 'Statement floral heels worn once to a wedding. No scuffs on heel tips, straps firm, soles nearly untouched.',
      images: gallery(PHOTOS.heelsFloral, PHOTOS.heelsFloral, PHOTOS.heelsFloral, PHOTOS.heelsFloral, PHOTOS.heelsFloral, PHOTOS.heelsFloral),
      startBid: 1200, currentBid: 1750, bidCount: 4, endsInHours: 70,
      history: [hist(1750, '@event.ready', '5h ago'), hist(1600, '@heel.hunter', '1d ago'), hist(1400, '@formal.fan', '2d ago'), hist(1200, '@bride.to.be', '3d ago')],
    },
  ],
}

export const vendors: Vendor[] = [
  { name: 'Vintage Vault', rating: 4.9, avatar: img(PHOTOS.leatherJacketWorn, 200), specialty: 'Vintage jackets & coats' },
  { name: 'SneakerHub', rating: 4.8, avatar: img(PHOTOS.jordansRed, 200), specialty: 'Verified pre-owned sneakers' },
  { name: 'StyleDistrict', rating: 4.7, avatar: img(PHOTOS.clothingRack, 200), specialty: 'Pre-loved streetwear' },
  { name: 'ThriftThreads', rating: 4.8, avatar: img(PHOTOS.rackShirts, 200), specialty: 'Shirts & everyday basics' },
  { name: 'DenimDen', rating: 4.9, avatar: img(PHOTOS.jeansFolded, 200), specialty: 'Jeans, pants & denim' },
]

export const heroImage = img('photo-1483985988355-763728e1935b', 1920)
export const marketImage = img(PHOTOS.clothingRack, 1000)
export const greenerImage = img(PHOTOS.outfitFlatBed, 600)
export const vendorCtaImage = img(PHOTOS.rackShirts, 800)
