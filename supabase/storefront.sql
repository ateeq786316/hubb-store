-- ============================================================================
-- Bazaar Collective → storefront migration
-- Converts the auction schema into a fixed-price e-commerce store.
-- Single-owner template: owner lists products with price/stock/sizes,
-- customers check out as guests with Cash on Delivery.
-- Run in the Supabase SQL Editor AFTER schema.sql (or on a fresh project —
-- it is self-contained apart from profiles/vendor_profiles/product_images).
-- ============================================================================

-- ---------- Remove auction machinery ----------
drop table if exists bids cascade;
drop table if exists orders cascade;
drop function if exists place_bid(uuid, integer);
drop function if exists accept_highest_bid(uuid);
drop function if exists end_auction(uuid);
drop function if exists publish_product(uuid);

alter table products drop column if exists start_bid;
alter table products drop column if exists status;
alter table products drop column if exists ends_at;

-- ---------- Products become sellable stock ----------
alter table products add column if not exists price integer check (price > 0);
alter table products add column if not exists stock integer not null default 0;
alter table products add column if not exists sizes text[] not null default '{}';
alter table products add column if not exists active boolean not null default false;
alter table products alter column condition drop not null;
alter table products alter column condition set default 'Like New';

-- ---------- Customer orders (COD, guest checkout) ----------
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  customer_city text not null default 'Lahore',
  total integer not null check (total >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'returned', 'cancelled')),
  courier text check (courier in ('trax', 'endrive')),
  tracking_id text,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  product_id uuid references products (id) on delete set null,
  product_name text not null,   -- snapshot at purchase time
  size text not null default '',
  quantity integer not null check (quantity > 0),
  unit_price integer not null   -- snapshot at purchase time
);

create index if not exists order_items_order_idx on order_items (order_id);
create index if not exists orders_status_idx on orders (status, created_at desc);

-- ---------- RPC: place_order ----------
-- Atomic: validates stock for every item, decrements inventory, writes the
-- order + items in one transaction. Guests can call it — no account needed.

create or replace function public.place_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_customer_city text,
  p_items jsonb  -- [{"product_id": "...", "size": "...", "quantity": 1}]
)
returns orders
language plpgsql
security definer set search_path = public
as $$
declare
  v_order orders%rowtype;
  v_item jsonb;
  v_product products%rowtype;
  v_total integer := 0;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty';
  end if;

  -- validate everything first (no partial orders)
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_product from products
    where id = (v_item ->> 'product_id')::uuid and active
    for update;

    if not found then
      raise exception 'A product in your cart is no longer available';
    end if;
    if v_product.stock < (v_item ->> 'quantity')::integer then
      raise exception '"%" only has % left in stock', v_product.name, v_product.stock;
    end if;
    v_total := v_total + v_product.price * (v_item ->> 'quantity')::integer;
  end loop;

  insert into orders (customer_name, customer_phone, customer_address, customer_city, total)
  values (p_customer_name, p_customer_phone, p_customer_address, p_customer_city, v_total)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_product from products where id = (v_item ->> 'product_id')::uuid;

    insert into order_items (order_id, product_id, product_name, size, quantity, unit_price)
    values (
      v_order.id, v_product.id, v_product.name,
      coalesce(v_item ->> 'size', ''), (v_item ->> 'quantity')::integer, v_product.price
    );

    update products set stock = stock - (v_item ->> 'quantity')::integer
    where id = v_product.id;
  end loop;

  return v_order;
end;
$$;

-- ---------- RPC: activate_product ----------
-- The "nothing hidden" rule survives the pivot: a product cannot go live
-- without all 6 angle photos.

create or replace function public.activate_product(p_product uuid)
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
  if not exists (
    select 1 from vendor_profiles vp
    where vp.id = v_product.vendor_id and vp.user_id = auth.uid()
  ) then
    raise exception 'Only the owning vendor can publish this product';
  end if;
  if v_product.price is null then
    raise exception 'Set a price before publishing';
  end if;

  select count(distinct angle) into v_angles
  from product_images where product_id = p_product;

  if v_angles < 6 then
    raise exception 'All 6 photos required (front, back, left, right, top, bottom) — % of 6 uploaded', v_angles;
  end if;

  update products set active = true where id = p_product returning * into v_product;
  return v_product;
end;
$$;

-- ---------- Row Level Security ----------

alter table orders enable row level security;
alter table order_items enable row level security;

-- products: replace old status-based read policy with active-based one
drop policy if exists "live products readable by everyone" on products;
create policy "active products readable by everyone"
  on products for select using (
    active = true
    or exists (
      select 1 from vendor_profiles vp
      where vp.id = products.vendor_id and vp.user_id = auth.uid()
    )
  );

-- orders: guests can create (COD checkout needs no account);
-- only the store owner can read or update them.
create policy "anyone can place an order"
  on orders for insert with check (true);
create policy "only owner reads orders"
  on orders for select using (
    exists (select 1 from vendor_profiles vp where vp.user_id = auth.uid())
  );
create policy "only owner updates orders"
  on orders for update using (
    exists (select 1 from vendor_profiles vp where vp.user_id = auth.uid())
  );

create policy "anyone can add order items"
  on order_items for insert with check (true);
create policy "only owner reads order items"
  on order_items for select using (
    exists (select 1 from vendor_profiles vp where vp.user_id = auth.uid())
  );
