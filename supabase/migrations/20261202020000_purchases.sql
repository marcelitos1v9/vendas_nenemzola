-- =============================================================
-- Entradas de mercadoria (compras de fornecedores)
-- Fluxo: registra o pedido feito no fornecedor -> quando chega,
-- "dar entrada" soma o estoque e grava o custo com frete diluído.
-- =============================================================

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  website text check (char_length(website) <= 200),
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now()
);
create unique index suppliers_name_key on public.suppliers (lower(name));

create type public.purchase_status as enum ('ordered', 'received', 'cancelled');

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity unique,
  supplier_id uuid not null references public.suppliers (id) on delete restrict,
  supplier_order_ref text check (char_length(supplier_order_ref) <= 60), -- nº do pedido no site do fornecedor
  ordered_at date not null default current_date,
  received_at timestamptz,
  status public.purchase_status not null default 'ordered',
  items_cents int not null default 0 check (items_cents >= 0),       -- soma dos itens (como na nota)
  shipping_cents int not null default 0 check (shipping_cents >= 0),
  discount_cents int not null default 0 check (discount_cents >= 0),  -- ex.: desconto do Pix
  other_cents int not null default 0 check (other_cents >= 0),        -- taxas, embalagem do fornecedor etc.
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index purchases_created_idx on public.purchases (created_at desc);
create index purchases_supplier_idx on public.purchases (supplier_id);
create trigger purchases_updated_at before update on public.purchases
  for each row execute function public.set_updated_at();

create table public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.purchases (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  description text check (char_length(description) <= 200),            -- nome como está na nota
  quantity int not null check (quantity between 1 and 999),             -- quantidade comprada (itens da nota)
  unit_price_cents int not null check (unit_price_cents >= 0),          -- preço pago por item da nota
  units_per_pack int not null default 1 check (units_per_pack between 1 and 100), -- kit com N unidades
  landed_unit_cost_cents int check (landed_unit_cost_cents >= 0),       -- custo por unidade com frete (ao receber)
  position int not null default 0
);
create index purchase_items_purchase_idx on public.purchase_items (purchase_id);
create index purchase_items_product_idx on public.purchase_items (product_id);

alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_items enable row level security;

create policy "admin gerencia fornecedores" on public.suppliers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin gerencia compras" on public.purchases
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin gerencia itens de compra" on public.purchase_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- -------------------------------------------------------------
-- Registrar compra. Itens com "new_product" criam o produto já
-- (inativo, sem preço) para completar foto e descrição depois.
-- p_items: [{"product_id": uuid} | {"new_product": {"name","brand","slug"}},
--           "description", "quantity", "unit_price_cents", "units_per_pack"]
-- -------------------------------------------------------------
create or replace function public.create_purchase(
  p_supplier_name text,
  p_supplier_website text,
  p_supplier_order_ref text,
  p_ordered_at date,
  p_shipping_cents int,
  p_discount_cents int,
  p_other_cents int,
  p_notes text,
  p_items jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_supplier_id uuid;
  v_purchase_id uuid;
  v_item jsonb;
  v_product_id uuid;
  v_slug text;
  v_base text;
  v_n int;
  v_qty int;
  v_price int;
  v_pack int;
  v_total int := 0;
  v_pos int := 0;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if nullif(trim(p_supplier_name), '') is null then
    raise exception 'fornecedor invalido';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0
     or jsonb_array_length(p_items) > 100 then
    raise exception 'itens invalidos';
  end if;
  if coalesce(p_shipping_cents, 0) < 0 or coalesce(p_discount_cents, 0) < 0 or coalesce(p_other_cents, 0) < 0 then
    raise exception 'valores invalidos';
  end if;

  select id into v_supplier_id from public.suppliers where lower(name) = lower(trim(p_supplier_name));
  if v_supplier_id is null then
    insert into public.suppliers (name, website)
    values (trim(p_supplier_name), nullif(trim(p_supplier_website), ''))
    returning id into v_supplier_id;
  elsif nullif(trim(p_supplier_website), '') is not null then
    update public.suppliers set website = trim(p_supplier_website)
     where id = v_supplier_id and website is null;
  end if;

  insert into public.purchases (supplier_id, supplier_order_ref, ordered_at, shipping_cents, discount_cents, other_cents, notes)
  values (v_supplier_id, nullif(trim(p_supplier_order_ref), ''), coalesce(p_ordered_at, current_date),
          coalesce(p_shipping_cents, 0), coalesce(p_discount_cents, 0), coalesce(p_other_cents, 0), nullif(trim(p_notes), ''))
  returning id into v_purchase_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::int;
    v_price := (v_item ->> 'unit_price_cents')::int;
    v_pack := coalesce((v_item ->> 'units_per_pack')::int, 1);
    if v_qty is null or v_qty < 1 or v_qty > 999 or v_price is null or v_price < 0
       or v_pack < 1 or v_pack > 100 then
      raise exception 'item invalido';
    end if;

    if v_item ? 'new_product' then
      if nullif(trim(v_item -> 'new_product' ->> 'name'), '') is null then
        raise exception 'nome do produto novo invalido';
      end if;
      v_base := v_item -> 'new_product' ->> 'slug';
      if v_base is null or v_base !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
        raise exception 'slug invalido';
      end if;
      v_slug := v_base;
      v_n := 1;
      while exists (select 1 from public.products where slug = v_slug) loop
        v_n := v_n + 1;
        v_slug := left(v_base, 75) || '-' || v_n;
      end loop;
      insert into public.products (name, brand, slug, price_cents, stock, active)
      values (trim(v_item -> 'new_product' ->> 'name'),
              nullif(trim(v_item -> 'new_product' ->> 'brand'), ''),
              v_slug, 0, 0, false)
      returning id into v_product_id;
    else
      select id into v_product_id from public.products where id = (v_item ->> 'product_id')::uuid;
      if v_product_id is null then
        raise exception 'produto nao encontrado';
      end if;
    end if;

    insert into public.purchase_items (purchase_id, product_id, description, quantity, unit_price_cents, units_per_pack, position)
    values (v_purchase_id, v_product_id, nullif(trim(v_item ->> 'description'), ''), v_qty, v_price, v_pack, v_pos);
    v_total := v_total + v_qty * v_price;
    v_pos := v_pos + 1;
  end loop;

  update public.purchases set items_cents = v_total where id = v_purchase_id;
  return v_purchase_id;
end;
$$;

-- -------------------------------------------------------------
-- Dar entrada: soma o estoque e grava o custo por unidade com o
-- frete/desconto/taxas rateados pelo valor de cada item.
-- O custo do produto vira a média ponderada com o estoque que já havia.
-- -------------------------------------------------------------
create or replace function public.receive_purchase(p_purchase_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_p public.purchases%rowtype;
  v_factor numeric;
  v_item public.purchase_items%rowtype;
  v_units int;
  v_landed int;
  v_prod public.products%rowtype;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select * into v_p from public.purchases where id = p_purchase_id for update;
  if not found then raise exception 'compra nao encontrada'; end if;
  if v_p.status <> 'ordered' then raise exception 'compra ja recebida ou cancelada'; end if;

  v_factor := case when v_p.items_cents > 0
    then greatest(v_p.items_cents + v_p.shipping_cents + v_p.other_cents - v_p.discount_cents, 0)::numeric / v_p.items_cents
    else 1 end;

  for v_item in select * from public.purchase_items where purchase_id = p_purchase_id order by position loop
    v_units := v_item.quantity * v_item.units_per_pack;
    v_landed := round(v_item.quantity * v_item.unit_price_cents * v_factor / v_units);

    select * into v_prod from public.products where id = v_item.product_id for update;
    update public.products
       set stock = stock + v_units,
           cost_cents = case
             when v_prod.cost_cents is not null and v_prod.stock > 0
               then round((v_prod.stock::numeric * v_prod.cost_cents + v_units::numeric * v_landed) / (v_prod.stock + v_units))
             else v_landed end
     where id = v_item.product_id;

    update public.purchase_items set landed_unit_cost_cents = v_landed where id = v_item.id;
  end loop;

  update public.purchases set status = 'received', received_at = now() where id = p_purchase_id;
end;
$$;

create or replace function public.cancel_purchase(p_purchase_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.purchases set status = 'cancelled'
   where id = p_purchase_id and status = 'ordered';
  if not found then raise exception 'so da para cancelar compra ainda nao recebida'; end if;
end;
$$;

revoke all on function public.create_purchase(text, text, text, date, int, int, int, text, jsonb) from public, anon;
revoke all on function public.receive_purchase(uuid) from public, anon;
revoke all on function public.cancel_purchase(uuid) from public, anon;
grant execute on function public.create_purchase(text, text, text, date, int, int, int, text, jsonb) to authenticated;
grant execute on function public.receive_purchase(uuid) to authenticated;
grant execute on function public.cancel_purchase(uuid) to authenticated;
