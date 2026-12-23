alter table orders add column if not exists delivery_fee integer not null default 0;

drop function if exists place_order(text, text, text, text, jsonb);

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
  v_total integer := 0;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty';
  end if;
  if p_delivery_fee < 0 then
    raise exception 'Invalid delivery fee';
  end if;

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

    update products set stock = stock - (v_item ->> 'quantity')::integer
    where id = v_product.id;
  end loop;

  return v_order;
end $$;

grant execute on function place_order(text, text, text, text, jsonb, integer) to anon, authenticated;
