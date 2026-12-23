-- Enforce delivery city server-side: orders outside Lahore are rejected in Postgres,
-- even if someone bypasses the browser UI.
create or replace function reject_unsupported_city()
returns trigger language plpgsql as $$
begin
  if lower(trim(new.customer_city)) <> 'lahore' then
    raise exception 'We currently deliver in Lahore only';
  end if;
  return new;
end $$;

drop trigger if exists orders_city_check on orders;
create trigger orders_city_check
  before insert or update of customer_city on orders
  for each row execute function reject_unsupported_city();
