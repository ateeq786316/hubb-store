-- ============================================================================
-- Bazaar Collective — demo seed data
-- Run AFTER schema.sql, and AFTER you have signed up at least one account
-- through the app UI. It turns your account into a verified vendor and
-- creates 3 live demo auctions with all 6 angle photos.
-- ============================================================================

-- 1. Make your account a vendor (uses the first registered user)
insert into vendor_profiles (user_id, shop_name, bio, specialty, verified, rating, review_count)
select id, 'Vintage Vault', 'Curated pre-loved jackets, denim and sneakers from Lahore.', 'Vintage jackets & coats', true, 4.8, 124
from profiles
order by created_at asc
limit 1
on conflict (user_id) do nothing;

-- 2. Demo products (all 6 angles uploaded — the publish rule is satisfied)
with v as (select id from vendor_profiles limit 1),
p1 as (
  insert into products (vendor_id, name, description, category, size, brand, color, condition, flaws, start_bid, status, ends_at)
  select v.id, 'Vintage Leather Biker Jacket',
    'Classic genuine leather biker jacket from the 90s. Thick hide, quilted lining, all zippers working.',
    'Jackets & Coats', 'M', 'Unbranded', 'Black', 'Gently Used',
    array['Light scuffing on left cuff', 'Zipper pull slightly tarnished'],
    2500, 'live', now() + interval '2 days'
  from v returning id
)
insert into product_images (product_id, angle, url)
select p1.id, a.angle, a.url from p1 cross join (values
  ('front',  'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80'),
  ('back',   'https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=900&q=80'),
  ('left',   'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80'),
  ('right',  'https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=900&q=80'),
  ('top',    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80'),
  ('bottom', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80')
) as a(angle, url);

with v as (select id from vendor_profiles limit 1),
p2 as (
  insert into products (vendor_id, name, description, category, size, brand, color, condition, flaws, start_bid, status, ends_at)
  select v.id, 'Nike Air Force 1 — Tan',
    'Worn less than 20 times. Uppers clean, soles have 90% life left.',
    'Sneakers', 'UK 9', 'Nike', 'Tan / White', 'Gently Used',
    array['Minor creasing on toe box'],
    3000, 'live', now() + interval '3 days'
  from v returning id
)
insert into product_images (product_id, angle, url)
select p2.id, a.angle, a.url from p2 cross join (values
  ('front',  'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80'),
  ('back',   'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?auto=format&fit=crop&w=900&q=80'),
  ('left',   'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80'),
  ('right',  'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?auto=format&fit=crop&w=900&q=80'),
  ('top',    'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?auto=format&fit=crop&w=900&q=80'),
  ('bottom', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80')
) as a(angle, url);

with v as (select id from vendor_profiles limit 1),
p3 as (
  insert into products (vendor_id, name, description, category, size, brand, color, condition, flaws, start_bid, status, ends_at)
  select v.id, 'Navy Slim-Fit Jeans',
    'Dark navy slim jeans, practically new — worn twice. No fading, no fraying at hems.',
    'Pants & Jeans', '32W / 30L', 'Denizen', 'Navy', 'Like New',
    '{}',
    700, 'live', now() + interval '4 days'
  from v returning id
)
insert into product_images (product_id, angle, url)
select p3.id, a.angle, a.url from p3 cross join (values
  ('front',  'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80'),
  ('back',   'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80'),
  ('left',   'https://images.unsplash.com/photo-1584865288642-42078afe6942?auto=format&fit=crop&w=900&q=80'),
  ('right',  'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80'),
  ('top',    'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=900&q=80'),
  ('bottom', 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80')
) as a(angle, url);
