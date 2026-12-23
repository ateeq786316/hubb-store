-- Per-size inventory + sale pricing + fit notes migration.

-- 1. per-size stock table
create table if not exists product_sizes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  size text not null,
  stock integer not null default 0 check (stock >= 0),
  unique(product_id, size)
);

-- migrate existing products: distribute current total stock across their sizes (first sizes get the remainder)
insert into product_sizes (product_id, size, stock)
select p.id, s.size,
  (p.stock / greatest(cardinality(p.sizes),1))
  + case when row_number() over (partition by p.id order by s.size) <= p.stock % greatest(cardinality(p.sizes),1) then 1 else 0 end
from products p
cross join lateral unnest(p.sizes) as s(size)
where cardinality(p.sizes) > 0
on conflict (product_id, size) do nothing;

-- products with no sizes array: keep them working with a single one-size row
insert into product_sizes (product_id, size, stock)
select id, 'One Size', stock from products
where not exists (select 1 from product_sizes ps where ps.product_id = products.id)
on conflict (product_id, size) do nothing;

-- RLS: anyone can read size availability; only the owner vendor can write
alter table product_sizes enable row level security;
create policy "public read sizes" on product_sizes for select using (true);
create policy "owner write sizes" on product_sizes for all to authenticated
  using (exists (select 1 from vendor_profiles vp where vp.user_id = auth.uid()))
  with check (exists (select 1 from vendor_profiles vp where vp.user_id = auth.uid()));

-- 2. sale pricing
alter table products add column if not exists compare_at_price integer;
alter table products drop constraint if exists compare_at_gt_price;
alter table products add constraint compare_at_gt_price check (compare_at_price is null or compare_at_price > price);

-- 3. fit guidance shown at the size selector
alter table products add column if not exists fit_note text not null default '';

-- 4. place_order rewritten for per-size stock
drop function if exists place_order(text, text, text, text, jsonb, integer);
create function place_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_customer_city text,
  p_items jsonb,
  p_delivery_fee integer default 0
)
returns orders language plpgsql security definer set search_path = public as $$
declare
  v_order orders%rowtype;
  v_item jsonb;
  v_product products%rowtype;
  v_size product_sizes%rowtype;
  v_total integer := 0;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty';
  end if;
  if p_delivery_fee < 0 then
    raise exception 'Invalid delivery fee';
  end if;

  -- validate everything first, locking the size rows (no overselling)
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_product from products
    where id = (v_item ->> 'product_id')::uuid and active;
    if not found then
      raise exception 'A product in your cart is no longer available';
    end if;

    select * into v_size from product_sizes
    where product_id = v_product.id and size = coalesce(v_item ->> 'size', '')
    for update;
    if not found then
      raise exception '"%" is not available in size %', v_product.name, coalesce(v_item ->> 'size', '');
    end if;
    if v_size.stock < (v_item ->> 'quantity')::integer then
      if v_size.stock = 0 then
        raise exception '"%" in size % is sold out', v_product.name, v_size.size;
      else
        raise exception '"%" in size % — only % left in stock', v_product.name, v_size.size, v_size.stock;
      end if;
    end if;
    v_total := v_total + v_product.price * (v_item ->> 'quantity')::integer;
  end loop;

  insert into orders (customer_name, customer_phone, customer_address, customer_city, total, delivery_fee)
  values (p_customer_name, p_customer_phone, p_customer_address, p_customer_city, v_total + p_delivery_fee, p_delivery_fee)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_product from products where id = (v_item ->> 'product_id')::uuid;

    insert into order_items (order_id, product_id, product_name, size, quantity, unit_price)
    values (
      v_order.id, v_product.id, v_product.name,
      coalesce(v_item ->> 'size', ''), (v_item ->> 'quantity')::integer, v_product.price
    );

    update product_sizes set stock = stock - (v_item ->> 'quantity')::integer
    where product_id = v_product.id and size = coalesce(v_item ->> 'size', '');
  end loop;

  return v_order;
end $$;

grant execute on function place_order(text, text, text, text, jsonb, integer) to anon, authenticated;
