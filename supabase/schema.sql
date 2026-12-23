-- ============================================================================
-- Bazaar Collective — Supabase schema
-- Auction marketplace for pre-loved clothing. Cash on delivery only.
-- Run this in the Supabase SQL Editor (or `supabase db push`).
-- ============================================================================

-- ---------- Tables ----------

create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  city text not null default 'Lahore',
  role text not null default 'buyer' check (role in ('buyer', 'vendor', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists vendor_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references profiles (id) on delete cascade,
  shop_name text not null,
  bio text,
  specialty text,
  city text not null default 'Lahore',
  verified boolean not null default false,
  rating numeric(2,1) not null default 0,
  review_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendor_profiles (id) on delete cascade,
  name text not null,
  description text not null default '',
  category text not null,
  size text not null default '',
  brand text not null default '',
  color text not null default '',
  condition text not null check (condition in ('Like New', 'Gently Used', 'Well Loved')),
  flaws text[] not null default '{}',
  start_bid integer not null check (start_bid > 0),
  status text not null default 'draft' check (status in ('draft', 'live', 'ended', 'sold', 'rejected')),
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products (id) on delete cascade,
  angle text not null check (angle in ('front', 'back', 'left', 'right', 'top', 'bottom')),
  url text not null,
  unique (product_id, angle)
);

create table if not exists bids (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products (id) on delete cascade,
  bidder_id uuid not null references profiles (id) on delete cascade,
  amount integer not null check (amount > 0),
  created_at timestamptz not null default now()
);

create index if not exists bids_product_idx on bids (product_id, amount desc);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references products (id),
  buyer_id uuid not null references profiles (id),
  vendor_id uuid not null references vendor_profiles (id),
  amount integer not null check (amount > 0),
  status text not null default 'pending_shipment'
    check (status in ('pending_shipment', 'shipped', 'delivered', 'returned', 'cancelled')),
  courier text check (courier in ('trax', 'endrive')),
  tracking_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Auto-create profile on signup ----------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- RPC: place_bid ----------
-- Atomic validation: product live, auction not ended, amount above current
-- highest + increment (or >= start bid when no bids yet).

create or replace function public.place_bid(p_product uuid, p_amount integer)
returns bids
language plpgsql
security definer set search_path = public
as $$
declare
  v_product products%rowtype;
  v_highest integer;
  v_bid bids%rowtype;
  v_increment constant integer := 100;
begin
  if auth.uid() is null then
    raise exception 'You must be logged in to bid';
  end if;

  select * into v_product from products where id = p_product for update;

  if not found then
    raise exception 'Product not found';
  end if;
  if v_product.status <> 'live' then
    raise exception 'This auction is not live';
  end if;
  if v_product.ends_at is not null and v_product.ends_at < now() then
    raise exception 'This auction has ended';
  end if;

  select max(amount) into v_highest from bids where product_id = p_product;

  if v_highest is null then
    if p_amount < v_product.start_bid then
      raise exception 'Minimum bid is PKR %', v_product.start_bid;
    end if;
  elsif p_amount < v_highest + v_increment then
    raise exception 'Minimum bid is PKR %', v_highest + v_increment;
  end if;

  insert into bids (product_id, bidder_id, amount)
  values (p_product, auth.uid(), p_amount)
  returning * into v_bid;

  return v_bid;
end;
$$;

-- ---------- RPC: publish_product ----------
-- Enforces the "nothing hidden" rule: all 6 angle photos must exist.

create or replace function public.publish_product(p_product uuid)
returns products
language plpgsql
security definer set search_path = public
as $$
declare
  v_product products%rowtype;
  v_angles integer;
begin
  select * into v_product from products where id = p_product;

  if not found then
    raise exception 'Product not found';
  end if;

  -- only the owning vendor may publish
  if not exists (
    select 1 from vendor_profiles vp
    where vp.id = v_product.vendor_id and vp.user_id = auth.uid()
  ) then
    raise exception 'Only the owning vendor can publish this product';
  end if;

  select count(distinct angle) into v_angles
  from product_images where product_id = p_product;

  if v_angles < 6 then
    raise exception 'All 6 photos are required (front, back, left, right, top, bottom) — % of 6 uploaded', v_angles;
  end if;

  update products
  set status = 'live'
  where id = p_product
  returning * into v_product;

  return v_product;
end;
$$;

-- ---------- RPC: accept_highest_bid ----------
-- Vendor accepts the current highest bid → creates the COD order.

create or replace function public.accept_highest_bid(p_product uuid)
returns orders
language plpgsql
security definer set search_path = public
as $$
declare
  v_product products%rowtype;
  v_bid bids%rowtype;
  v_order orders%rowtype;
begin
  select * into v_product from products where id = p_product for update;

  if not found then
    raise exception 'Product not found';
  end if;

  if not exists (
    select 1 from vendor_profiles vp
    where vp.id = v_product.vendor_id and vp.user_id = auth.uid()
  ) then
    raise exception 'Only the owning vendor can accept a bid';
  end if;

  if v_product.status <> 'live' then
    raise exception 'Auction is not live';
  end if;

  select * into v_bid from bids
  where product_id = p_product
  order by amount desc, created_at asc
  limit 1;

  if not found then
    raise exception 'No bids to accept yet';
  end if;

  insert into orders (product_id, buyer_id, vendor_id, amount)
  values (p_product, v_bid.bidder_id, v_product.vendor_id, v_bid.amount)
  returning * into v_order;

  update products set status = 'sold' where id = p_product;

  return v_order;
end;
$$;

-- ---------- RPC: end_auction ----------
-- Anyone can trigger lazy close of an expired auction; selling to the
-- highest bidder automatically if bids exist.

create or replace function public.end_auction(p_product uuid)
returns text
language plpgsql
security definer set search_path = public
as $$
declare
  v_product products%rowtype;
  v_bid bids%rowtype;
begin
  select * into v_product from products where id = p_product for update;

  if not found then
    return 'not_found';
  end if;
  if v_product.status <> 'live' then
    return 'not_live';
  end if;
  if v_product.ends_at is null or v_product.ends_at > now() then
    return 'still_running';
  end if;

  select * into v_bid from bids
  where product_id = p_product
  order by amount desc, created_at asc
  limit 1;

  if found then
    insert into orders (product_id, buyer_id, vendor_id, amount)
    values (p_product, v_bid.bidder_id, v_product.vendor_id, v_bid.amount)
    on conflict (product_id) do nothing;
    update products set status = 'sold' where id = p_product;
    return 'sold';
  else
    update products set status = 'ended' where id = p_product;
    return 'ended_no_bids';
  end if;
end;
$$;

-- ---------- Row Level Security ----------

alter table profiles enable row level security;
alter table vendor_profiles enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table bids enable row level security;
alter table orders enable row level security;

-- profiles: anyone can read basic info, users update their own
create policy "profiles readable by everyone"
  on profiles for select using (true);
create policy "users update own profile"
  on profiles for update using (auth.uid() = id);
create policy "users insert own profile"
  on profiles for insert with check (auth.uid() = id);

-- vendor_profiles: public read, owner writes
create policy "vendors readable by everyone"
  on vendor_profiles for select using (true);
create policy "vendor creates own profile"
  on vendor_profiles for insert with check (auth.uid() = user_id);
create policy "vendor updates own profile"
  on vendor_profiles for update using (auth.uid() = user_id);

-- products: non-draft products are public; drafts only visible to owner vendor
create policy "live products readable by everyone"
  on products for select using (
    status <> 'draft'
    or exists (
      select 1 from vendor_profiles vp
      where vp.id = products.vendor_id and vp.user_id = auth.uid()
    )
  );
create policy "vendor inserts own products"
  on products for insert with check (
    exists (
      select 1 from vendor_profiles vp
      where vp.id = vendor_id and vp.user_id = auth.uid()
    )
  );
create policy "vendor updates own products"
  on products for update using (
    exists (
      select 1 from vendor_profiles vp
      where vp.id = vendor_id and vp.user_id = auth.uid()
    )
  );

-- product_images: public read, owner vendor writes
create policy "images readable by everyone"
  on product_images for select using (true);
create policy "vendor manages own images"
  on product_images for insert with check (
    exists (
      select 1 from products p
      join vendor_profiles vp on vp.id = p.vendor_id
      where p.id = product_id and vp.user_id = auth.uid()
    )
  );
create policy "vendor deletes own images"
  on product_images for delete using (
    exists (
      select 1 from products p
      join vendor_profiles vp on vp.id = p.vendor_id
      where p.id = product_id and vp.user_id = auth.uid()
    )
  );

-- bids: public read; direct insert only for the bidder themselves at a valid
-- amount — the place_bid RPC is the preferred path (atomic), but simple
-- inserts are still constrained here.
create policy "bids readable by everyone"
  on bids for select using (true);
create policy "no direct bid inserts — use place_bid()"
  on bids for insert with check (false);

-- orders: buyer or owning vendor can read; vendor updates shipping state;
-- buyer confirms delivery / marks return.
create policy "order parties can read"
  on orders for select using (
    buyer_id = auth.uid()
    or exists (
      select 1 from vendor_profiles vp
      where vp.id = orders.vendor_id and vp.user_id = auth.uid()
    )
  );
create policy "vendor updates own order"
  on orders for update using (
    exists (
      select 1 from vendor_profiles vp
      where vp.id = orders.vendor_id and vp.user_id = auth.uid()
    )
    or buyer_id = auth.uid()
  );

-- ---------- Storage bucket for product photos ----------
-- Run in the dashboard or uncomment:
-- insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true);
-- create policy "public read product images" on storage.objects for select using (bucket_id = 'product-images');
-- create policy "authenticated vendors upload" on storage.objects for insert with check (bucket_id = 'product-images' and auth.role() = 'authenticated');
