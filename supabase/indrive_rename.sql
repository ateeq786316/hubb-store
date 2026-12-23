alter table orders drop constraint if exists orders_courier_check;
update orders set courier = 'indrive' where courier = 'endrive';
alter table orders add constraint orders_courier_check check (courier in ('trax', 'indrive'));
