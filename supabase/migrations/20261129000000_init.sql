-- =============================================================
-- Catálogo de vendas: esquema inicial
-- Fase 1: catálogo + WhatsApp + vendas registradas manualmente
-- Fase 2 (pronto no esquema): checkout direto e pagamentos online
-- =============================================================

create extension if not exists pgcrypto;

-- ---------- Admins ----------
-- Só quem estiver nesta tabela acessa a área administrativa.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- updated_at ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Categorias ----------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  position int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

-- ---------- Produtos ----------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '' check (char_length(description) <= 4000),
  brand text check (char_length(brand) <= 80),
  price_cents int not null check (price_cents >= 0),
  compare_at_price_cents int check (compare_at_price_cents is null or compare_at_price_cents >= 0),
  cost_cents int check (cost_cents is null or cost_cents >= 0), -- custo: só admin vê (para relatório de lucro)
  stock int not null default 0 check (stock >= 0),
  images text[] not null default '{}',
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category_id);
create index products_active_idx on public.products (active, featured);
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- Visão pública: esconde custo e estoque exato do público
create view public.catalog_products
with (security_invoker = true)
as
  select p.id, p.slug, p.name, p.description, p.brand, p.price_cents,
         p.compare_at_price_cents, p.images, p.featured, p.created_at,
         (p.stock > 0) as in_stock,
         c.slug as category_slug, c.name as category_name
  from public.products p
  left join public.categories c on c.id = p.category_id
  where p.active and (c.id is null or c.active);

-- ---------- Clientes (fase 2: checkout direto) ----------
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  phone text check (char_length(phone) <= 20),
  email text check (char_length(email) <= 200),
  created_at timestamptz not null default now()
);

-- ---------- Pedidos ----------
create type public.order_status as enum ('pending', 'paid', 'shipped', 'delivered', 'cancelled');
create type public.order_channel as enum ('whatsapp', 'site', 'presencial');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity unique,
  customer_id uuid references public.customers (id) on delete set null,
  customer_name text check (char_length(customer_name) <= 120),
  customer_phone text check (char_length(customer_phone) <= 20),
  channel public.order_channel not null default 'whatsapp',
  status public.order_status not null default 'pending',
  subtotal_cents int not null default 0 check (subtotal_cents >= 0),
  discount_cents int not null default 0 check (discount_cents >= 0),
  shipping_cents int not null default 0 check (shipping_cents >= 0),
  total_cents int not null default 0 check (total_cents >= 0),
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_created_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (status);
create index orders_customer_idx on public.orders (customer_id);
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null, -- snapshot do nome no momento da venda
  unit_price_cents int not null check (unit_price_cents >= 0),
  unit_cost_cents int check (unit_cost_cents is null or unit_cost_cents >= 0),
  quantity int not null check (quantity > 0 and quantity <= 999)
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);

-- ---------- Pagamentos (fase 2) ----------
create type public.payment_status as enum ('pending', 'approved', 'refused', 'refunded', 'cancelled');

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  provider text not null check (char_length(provider) <= 40), -- 'manual', 'mercadopago', 'stripe'...
  provider_payment_id text,
  method text check (char_length(method) <= 40),            -- 'pix', 'cartao', 'dinheiro'...
  status public.payment_status not null default 'pending',
  amount_cents int not null check (amount_cents >= 0),
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_payment_id)
);
create index payments_order_idx on public.payments (order_id);
create trigger payments_updated_at before update on public.payments
  for each row execute function public.set_updated_at();

-- ---------- Cliques no WhatsApp (interesse) ----------
create table public.whatsapp_clicks (
  id bigint generated always as identity primary key,
  product_id uuid references public.products (id) on delete set null,
  created_at timestamptz not null default now()
);
create index whatsapp_clicks_created_idx on public.whatsapp_clicks (created_at desc);
create index whatsapp_clicks_product_idx on public.whatsapp_clicks (product_id);

-- Registra um clique sem dar acesso de escrita direto à tabela
create or replace function public.log_whatsapp_click(p_product_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_product_id is not null and not exists (
    select 1 from public.products where id = p_product_id and active
  ) then
    return;
  end if;
  insert into public.whatsapp_clicks (product_id) values (p_product_id);
end;
$$;
revoke all on function public.log_whatsapp_click(uuid) from public;
grant execute on function public.log_whatsapp_click(uuid) to anon, authenticated;

-- =============================================================
-- RLS
-- =============================================================
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.whatsapp_clicks enable row level security;

create policy "admin le admins" on public.admins
  for select to authenticated using ((select public.is_admin()));

create policy "publico le categorias ativas" on public.categories
  for select to anon, authenticated using (active or (select public.is_admin()));
create policy "admin gerencia categorias" on public.categories
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "publico le produtos ativos" on public.products
  for select to anon, authenticated using (active or (select public.is_admin()));
create policy "admin gerencia produtos" on public.products
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "admin gerencia clientes" on public.customers
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin gerencia pedidos" on public.orders
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin gerencia itens" on public.order_items
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin gerencia pagamentos" on public.payments
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin le cliques" on public.whatsapp_clicks
  for select to authenticated using ((select public.is_admin()));

-- O público não pode ler custo nem estoque direto da tabela: só pela visão
revoke select on public.products from anon;
grant select (id, slug, name, description, brand, price_cents, compare_at_price_cents,
              images, featured, active, stock, category_id, created_at)
  on public.products to anon;
grant select on public.catalog_products to anon, authenticated;

-- =============================================================
-- Relatórios (somente admin)
-- =============================================================
create or replace function public.sales_summary(p_from timestamptz, p_to timestamptz)
returns table (
  orders_count bigint,
  revenue_cents bigint,
  cost_cents bigint,
  avg_ticket_cents bigint,
  whatsapp_clicks bigint
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
  with o as (
    select * from public.orders
    where created_at >= p_from and created_at < p_to
      and status in ('paid', 'shipped', 'delivered')
  )
  select
    (select count(*) from o),
    (select coalesce(sum(total_cents), 0) from o)::bigint,
    (select coalesce(sum(i.unit_cost_cents * i.quantity), 0)
       from public.order_items i join o on o.id = i.order_id)::bigint,
    (select coalesce(avg(total_cents), 0) from o)::bigint,
    (select count(*) from public.whatsapp_clicks w
       where w.created_at >= p_from and w.created_at < p_to);
end;
$$;

create or replace function public.top_products(p_from timestamptz, p_to timestamptz, p_limit int default 10)
returns table (product_name text, quantity bigint, revenue_cents bigint, clicks bigint)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
  select i.product_name,
         sum(i.quantity)::bigint,
         sum(i.quantity * i.unit_price_cents)::bigint,
         (select count(*) from public.whatsapp_clicks w
           where w.product_id = i.product_id
             and w.created_at >= p_from and w.created_at < p_to)
  from public.order_items i
  join public.orders o on o.id = i.order_id
  where o.created_at >= p_from and o.created_at < p_to
    and o.status in ('paid', 'shipped', 'delivered')
  group by i.product_name, i.product_id
  order by 3 desc
  limit least(greatest(p_limit, 1), 50);
end;
$$;

create or replace function public.sales_by_day(p_from timestamptz, p_to timestamptz)
returns table (day date, orders_count bigint, revenue_cents bigint)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
  select (o.created_at at time zone 'America/Sao_Paulo')::date,
         count(*)::bigint,
         sum(o.total_cents)::bigint
  from public.orders o
  where o.created_at >= p_from and o.created_at < p_to
    and o.status in ('paid', 'shipped', 'delivered')
  group by 1 order by 1;
end;
$$;

revoke all on function public.sales_summary(timestamptz, timestamptz) from public, anon;
revoke all on function public.top_products(timestamptz, timestamptz, int) from public, anon;
revoke all on function public.sales_by_day(timestamptz, timestamptz) from public, anon;
grant execute on function public.sales_summary(timestamptz, timestamptz) to authenticated;
grant execute on function public.top_products(timestamptz, timestamptz, int) to authenticated;
grant execute on function public.sales_by_day(timestamptz, timestamptz) to authenticated;

-- =============================================================
-- Storage: fotos dos produtos (leitura pública, escrita só admin)
-- =============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "admin envia fotos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));
create policy "admin altera fotos" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));
create policy "admin apaga fotos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

-- =============================================================
-- Registrar venda (admin). Preço vem do banco, nunca do navegador.
-- Na fase 2, o checkout do site usa a mesma lógica com canal 'site'.
-- =============================================================
create or replace function public.create_order(
  p_items jsonb,                 -- [{"product_id": "...", "quantity": 1}]
  p_customer_name text,
  p_customer_phone text,
  p_channel public.order_channel,
  p_status public.order_status,
  p_discount_cents int default 0,
  p_shipping_cents int default 0,
  p_notes text default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty int;
  v_subtotal int := 0;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0
     or jsonb_array_length(p_items) > 50 then
    raise exception 'itens invalidos';
  end if;
  if coalesce(p_discount_cents, 0) < 0 or coalesce(p_shipping_cents, 0) < 0 then
    raise exception 'valores invalidos';
  end if;

  insert into public.orders (customer_name, customer_phone, channel, status, discount_cents, shipping_cents, notes)
  values (nullif(trim(p_customer_name), ''), nullif(trim(p_customer_phone), ''), p_channel, p_status,
          coalesce(p_discount_cents, 0), coalesce(p_shipping_cents, 0), nullif(trim(p_notes), ''))
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 999 then
      raise exception 'quantidade invalida';
    end if;

    select * into v_product from public.products
      where id = (v_item ->> 'product_id')::uuid
      for update;
    if not found then
      raise exception 'produto nao encontrado';
    end if;

    insert into public.order_items (order_id, product_id, product_name, unit_price_cents, unit_cost_cents, quantity)
    values (v_order_id, v_product.id, v_product.name, v_product.price_cents, v_product.cost_cents, v_qty);

    update public.products set stock = greatest(stock - v_qty, 0) where id = v_product.id;
    v_subtotal := v_subtotal + v_product.price_cents * v_qty;
  end loop;

  update public.orders
     set subtotal_cents = v_subtotal,
         total_cents = greatest(v_subtotal - coalesce(p_discount_cents, 0), 0) + coalesce(p_shipping_cents, 0)
   where id = v_order_id;

  if p_status in ('paid', 'shipped', 'delivered') then
    insert into public.payments (order_id, provider, method, status, amount_cents)
    select v_order_id, 'manual', null, 'approved', total_cents from public.orders where id = v_order_id;
  end if;

  return v_order_id;
end;
$$;
revoke all on function public.create_order(jsonb, text, text, public.order_channel, public.order_status, int, int, text) from public, anon;
grant execute on function public.create_order(jsonb, text, text, public.order_channel, public.order_status, int, int, text) to authenticated;
