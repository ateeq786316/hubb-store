-- Seed shoe catalog for SOLE & SONS demo store.
-- Deactivates auction-era demo items, inserts fixed-price shoes with 6-angle photos.

update products set active = false;

do $$
declare
  v_vendor uuid;
  pid uuid;
  img constant text := 'https://images.unsplash.com/%s?auto=format&fit=crop&w=1200&q=80';
begin
  select id into v_vendor from vendor_profiles limit 1;
  if v_vendor is null then raise exception 'no vendor profile'; end if;

  -- helper inline: insert product + six images
  -- 1. Chelsea boots
  insert into products (vendor_id, name, description, category, brand, color, sizes, price, stock, active)
  values (v_vendor, 'Chelsea Boot — Espresso Suede',
    'Handcrafted chelsea boot in full-grain espresso suede. Goodyear-welted leather sole, elastic side panels, pull tab. Lightly worn — see photos, no hidden flaws.\n\nFits true to size.',
    'Chelsea Boots', 'Handcrafted', 'Espresso', array['40','41','42','43','44'], 12500, 5, true)
  returning id into pid;
  insert into product_images (product_id, angle, url) values
    (pid, 'front',  format(img, 'photo-1608256246200-53e635b5b65f')),
    (pid, 'back',   format(img, 'photo-1520639888713-7851133b1ed0')),
    (pid, 'left',   format(img, 'photo-1449505278894-297fdb3edbc1')),
    (pid, 'right',  format(img, 'photo-1542838132-92c53300491e')),
    (pid, 'top',    format(img, 'photo-1512374382149-233c42b6a83b')),
    (pid, 'bottom', format(img, 'photo-1575537302964-96cd47c06b1b'));

  -- 2. Long boots
  insert into products (vendor_id, name, description, category, brand, color, sizes, price, stock, active)
  values (v_vendor, 'Knee-High Riding Boot — Black',
    'Tall black leather riding boot with block heel. Full-length inner zip. Polished finish, minimal creasing at the ankle — visible in the side photos.\n\nFits narrow; size up if between sizes.',
    'Long Boots', 'Atelier Noir', 'Black', array['36','37','38','39','40'], 15900, 3, true)
  returning id into pid;
  insert into product_images (product_id, angle, url) values
    (pid, 'front',  format(img, 'photo-1520639888713-7851133b1ed0')),
    (pid, 'back',   format(img, 'photo-1638247025967-b4e38f787b76')),
    (pid, 'left',   format(img, 'photo-1608256246200-53e635b5b65f')),
    (pid, 'right',  format(img, 'photo-1449505278894-297fdb3edbc1')),
    (pid, 'top',    format(img, 'photo-1575537302964-96cd47c06b1b')),
    (pid, 'bottom', format(img, 'photo-1512374382149-233c42b6a83b'));

  -- 3. Sneakers
  insert into products (vendor_id, name, description, category, brand, color, sizes, price, stock, active)
  values (v_vendor, 'Court Sneaker — Ivory White',
    'Minimal court sneaker in ivory full-grain leather. Margom-style cupsole, tonal laces. Cleaned and conditioned after every wear.\n\nTrue to size.',
    'Sneakers', 'Studio 9', 'Ivory', array['40','41','42','43','44','45'], 8900, 8, true)
  returning id into pid;
  insert into product_images (product_id, angle, url) values
    (pid, 'front',  format(img, 'photo-1575537302964-96cd47c06b1b')),
    (pid, 'back',   format(img, 'photo-1542838132-92c53300491e')),
    (pid, 'left',   format(img, 'photo-1512374382149-233c42b6a83b')),
    (pid, 'right',  format(img, 'photo-1638247025967-b4e38f787b76')),
    (pid, 'top',    format(img, 'photo-1608256246200-53e635b5b65f')),
    (pid, 'bottom', format(img, 'photo-1449505278894-297fdb3edbc1'));

  -- 4. High tops
  insert into products (vendor_id, name, description, category, brand, color, sizes, price, stock, active)
  values (v_vendor, 'High-Top Sneaker — Desert Tan',
    'Canvas and suede high-top in desert tan. Cushioned collar, vulcanized sole. Small scuff on the right toe cap — shown clearly in the right-side photo.\n\nRuns half a size large.',
    'High Tops', 'Studio 9', 'Desert Tan', array['41','42','43'], 6500, 2, true)
  returning id into pid;
  insert into product_images (product_id, angle, url) values
    (pid, 'front',  format(img, 'photo-1512374382149-233c42b6a83b')),
    (pid, 'back',   format(img, 'photo-1575537302964-96cd47c06b1b')),
    (pid, 'left',   format(img, 'photo-1542838132-92c53300491e')),
    (pid, 'right',  format(img, 'photo-1608256246200-53e635b5b65f')),
    (pid, 'top',    format(img, 'photo-1449505278894-297fdb3edbc1')),
    (pid, 'bottom', format(img, 'photo-1520639888713-7851133b1ed0'));

  -- 5. Formal shoes
  insert into products (vendor_id, name, description, category, brand, color, sizes, price, stock, active)
  values (v_vendor, 'Oxford Cap-Toe — Oxblood',
    'Classic cap-toe oxford in oxblood calfskin. Leather lining, closed lacing. Mirror-shined toe, faint heel wear visible in the bottom photo.\n\nFits true to size.',
    'Formal Shoes', 'Atelier Noir', 'Oxblood', array['40','41','42','43'], 11200, 4, true)
  returning id into pid;
  insert into product_images (product_id, angle, url) values
    (pid, 'front',  format(img, 'photo-1449505278894-297fdb3edbc1')),
    (pid, 'back',   format(img, 'photo-1608256246200-53e635b5b65f')),
    (pid, 'left',   format(img, 'photo-1638247025967-b4e38f787b76')),
    (pid, 'right',  format(img, 'photo-1520639888713-7851133b1ed0')),
    (pid, 'top',    format(img, 'photo-1575537302964-96cd47c06b1b')),
    (pid, 'bottom', format(img, 'photo-1542838132-92c53300491e'));
end $$;

select name, category, price, stock, active from products where active order by created_at desc;
