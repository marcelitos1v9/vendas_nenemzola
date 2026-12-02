-- Cancelar uma venda devolve os itens ao estoque; reabrir uma venda cancelada
-- baixa de novo. Antes, cancelar no painel deixava o estoque errado.

create or replace function public.restock_on_order_cancel()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if old.status is distinct from 'cancelled' and new.status = 'cancelled' then
    update public.products p
       set stock = p.stock + i.qty
      from (select product_id, sum(quantity)::int as qty
              from public.order_items
             where order_id = new.id and product_id is not null
             group by product_id) i
     where p.id = i.product_id;
  elsif old.status = 'cancelled' and new.status is distinct from 'cancelled' then
    update public.products p
       set stock = greatest(p.stock - i.qty, 0)
      from (select product_id, sum(quantity)::int as qty
              from public.order_items
             where order_id = new.id and product_id is not null
             group by product_id) i
     where p.id = i.product_id;
  end if;
  return new;
end;
$$;

revoke all on function public.restock_on_order_cancel() from public, anon, authenticated;

drop trigger if exists orders_restock_on_cancel on public.orders;
create trigger orders_restock_on_cancel
  after update of status on public.orders
  for each row
  when (old.status is distinct from new.status)
  execute function public.restock_on_order_cancel();
