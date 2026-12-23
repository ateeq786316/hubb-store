-- E-commerce functions: atomic checkout with stock validation + six-photo activation rule.
-- Run in Supabase SQL editor (or psql) AFTER storefront.sql.

-- Activate (publish) a product only when all six angle photos exist.
create or replace function activate_product(p_product uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_count int;
  v_angles text[];
begin
  select count(*), array_agg(distinct angle) into v_count, v_angles
  from product_images where product_id = p_product;

  if v_count < 6 or not (array['front','back','left','right','top','bottom'] <@ coalesce(v_angles, array[]::text[])) then
    raise exception 'Product cannot go live: all six angle photos (front, back, left, right, top, bottom) are required. Currently % uploaded.', coalesce(v_count, 0);
  end if;

  update products set active = true, updated_at = now() where id = p_product;
end $$;

-- Place a customer order atomically: validate stock for every line, decrement inventory,
-- create order + items with price snapshot. Rolls back entirely on any failure.
create or replace function place_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_customer_city text,
  p_items jsonb
)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid;
  v_total numeric := 0;
  item jsonb;
  v_product record;
  v_qty int;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty';
  end if;

  -- validate all items first
  for item in select * from jsonb_array_elements(p_items) loop
    v_qty := (item->>'quantity')::int;
    if v_qty < 1 then raise exception 'Invalid quantity'; end if;

    select * into v_product from products where id = (item->>'product_id')::uuid and active = true;
    if not found then
      raise exception 'A product in your cart is no longer available';
    end if;
    if v_product.stock < v_qty then
      raise exception '"%" — only % left in stock (you asked for %)', v_product.name, v_product.stock, v_qty;
    end if;
    v_total := v_total + v_product.price * v_qty;
  end loop;

  insert into orders (customer_name, customer_phone, customer_address, customer_city, total, status)
  values (p_customer_name, p_customer_phone, p_customer_address, p_customer_city, v_total, 'new')
  returning id into v_order_id;

  for item in select * from jsonb_array_elements(p_items) loop
    v_qty := (item->>'quantity')::int;
    select * into v_product from products where id = (item->>'product_id')::uuid;

    insert into order_items (order_id, product_id, product_name, size, quantity, unit_price)
    values (v_order_id, v_product.id, v_product.name, coalesce(item->>'size', ''), v_qty, v_product.price);

    update products set stock = stock - v_qty, updated_at = now() where id = v_product.id;
  end loop;

  return json_build_object('id', v_order_id, 'total', v_total);
end $$;

-- Public guests must be able to place orders through the RPC.
grant execute on function place_order(text, text, text, text, jsonb) to anon, authenticated;
grant execute on function activate_product(uuid) to authenticated;

-- Guests write orders through the function only; direct table access stays owner-only.
-- (RLS on orders/order_items already restricts SELECT to the owner vendor.)
