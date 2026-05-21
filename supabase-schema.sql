create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  email text not null,
  phone text not null,
  address text not null,
  city text not null,
  payment_method text not null,
  payment_details jsonb not null default '{}'::jsonb,
  total numeric not null,
  items jsonb not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

drop policy if exists "Allow public order inserts" on public.orders;
drop policy if exists "Allow public order reads" on public.orders;
drop policy if exists "Customers can create own orders" on public.orders;
drop policy if exists "Customers can read own orders" on public.orders;
drop policy if exists "Admins can read all orders" on public.orders;
drop policy if exists "Admins can update order status" on public.orders;

alter table public.orders add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.orders add column if not exists payment_details jsonb not null default '{}'::jsonb;

grant usage on schema public to anon, authenticated;
grant insert, select, update on public.orders to authenticated;

alter table public.orders enable row level security;

create policy "Customers can create own orders"
on public.orders
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Customers can read own orders"
on public.orders
for select
to authenticated
using (auth.uid() = user_id);

create policy "Admins can read all orders"
on public.orders
for select
to authenticated
using (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and (auth.jwt() ->> 'aal') = 'aal2'
);

create policy "Admins can update order status"
on public.orders
for update
to authenticated
using (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and (auth.jwt() ->> 'aal') = 'aal2'
)
with check (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and (auth.jwt() ->> 'aal') = 'aal2'
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  email text,
  phone text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

drop policy if exists "Anyone can create contact messages" on public.contact_messages;
drop policy if exists "Admins can read contact messages" on public.contact_messages;
drop policy if exists "Admins can update contact messages" on public.contact_messages;

grant insert on public.contact_messages to anon, authenticated;
grant select, update on public.contact_messages to authenticated;

alter table public.contact_messages enable row level security;

create policy "Anyone can create contact messages"
on public.contact_messages
for insert
to anon, authenticated
with check (true);

create policy "Admins can read contact messages"
on public.contact_messages
for select
to authenticated
using (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and (auth.jwt() ->> 'aal') = 'aal2'
);

create policy "Admins can update contact messages"
on public.contact_messages
for update
to authenticated
using (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and (auth.jwt() ->> 'aal') = 'aal2'
)
with check (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  and (auth.jwt() ->> 'aal') = 'aal2'
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric not null check (price >= 0),
  image_url text not null,
  description text,
  barcode text unique,
  stock integer not null default 0,
  featured boolean not null default false,
  is_active boolean not null default true,
  option_groups jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

drop policy if exists "Anyone can read active products" on public.products;
drop policy if exists "Admins can manage products" on public.products;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

alter table public.products enable row level security;

create policy "Anyone can read active products"
on public.products
for select
to anon, authenticated
using (is_active = true);

create policy "Admins can manage products"
on public.products
for all
to authenticated
using (
  coalesce(
    auth.jwt() -> 'app_metadata' ->> 'role',
    auth.jwt() -> 'user_metadata' ->> 'role'
  ) in ('admin', 'vendor')
)
with check (
  coalesce(
    auth.jwt() -> 'app_metadata' ->> 'role',
    auth.jwt() -> 'user_metadata' ->> 'role'
  ) in ('admin', 'vendor')
);

create or replace view public.product
with (security_invoker = true)
as
select * from public.products;

grant select on public.product to anon, authenticated;

create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete cascade not null,
  product_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

grant select, insert, delete on public.wishlist_items to authenticated;

alter table public.wishlist_items enable row level security;

drop policy if exists "Users can read own wishlist" on public.wishlist_items;
drop policy if exists "Users can save own wishlist" on public.wishlist_items;
drop policy if exists "Users can delete own wishlist" on public.wishlist_items;

create policy "Users can read own wishlist"
on public.wishlist_items
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can save own wishlist"
on public.wishlist_items
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can delete own wishlist"
on public.wishlist_items
for delete
to authenticated
using (auth.uid() = user_id);

create table if not exists public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  token text not null unique,
  platform text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace view public.push_token
with (security_invoker = true)
as
select * from public.push_tokens;

grant select, insert, update, delete on public.push_tokens to authenticated;
grant select on public.push_token to authenticated;

alter table public.push_tokens enable row level security;

drop policy if exists "Users can save own push tokens" on public.push_tokens;
drop policy if exists "Users can read own push tokens" on public.push_tokens;
drop policy if exists "Users can update own push tokens" on public.push_tokens;
drop policy if exists "Users can delete own push tokens" on public.push_tokens;
drop policy if exists "Admins can read push tokens" on public.push_tokens;

create policy "Users can save own push tokens"
on public.push_tokens
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can read own push tokens"
on public.push_tokens
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can update own push tokens"
on public.push_tokens
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete own push tokens"
on public.push_tokens
for delete
to authenticated
using (auth.uid() = user_id);

create policy "Admins can read push tokens"
on public.push_tokens
for select
to authenticated
using (
  coalesce(
    auth.jwt() -> 'app_metadata' ->> 'role',
    auth.jwt() -> 'user_metadata' ->> 'role'
  ) in ('admin', 'vendor')
);

create or replace function public.create_order_with_stock(p_order jsonb)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  product_uuid uuid;
  requested_qty integer;
  available_stock integer;
  new_order public.orders;
begin
  if auth.uid() is null then
    raise exception 'Login required before placing an order.';
  end if;

  for item in select * from jsonb_array_elements(coalesce(p_order -> 'items', '[]'::jsonb))
  loop
    product_uuid := (item ->> 'product_id')::uuid;
    requested_qty := greatest(coalesce((item ->> 'qty')::integer, 0), 0);

    if product_uuid is null or requested_qty <= 0 then
      raise exception 'Invalid order item.';
    end if;

    select stock
    into available_stock
    from public.products
    where id = product_uuid
    for update;

    if available_stock is null then
      raise exception 'Product % was not found.', product_uuid;
    end if;

    if available_stock < requested_qty then
      raise exception 'Only % item(s) are available for product %.', available_stock, product_uuid;
    end if;

    update public.products
    set stock = stock - requested_qty
    where id = product_uuid;
  end loop;

  insert into public.orders (
    id,
    user_id,
    customer_name,
    email,
    phone,
    address,
    city,
    payment_method,
    payment_details,
    total,
    items,
    status
  )
  values (
    coalesce((p_order ->> 'id')::uuid, gen_random_uuid()),
    auth.uid(),
    p_order ->> 'customer_name',
    p_order ->> 'email',
    p_order ->> 'phone',
    p_order ->> 'address',
    p_order ->> 'city',
    p_order ->> 'payment_method',
    coalesce(p_order -> 'payment_details', '{}'::jsonb),
    (p_order ->> 'total')::numeric,
    coalesce(p_order -> 'items', '[]'::jsonb),
    coalesce(p_order ->> 'status', 'pending')
  )
  returning * into new_order;

  return new_order;
end;
$$;

grant execute on function public.create_order_with_stock(jsonb) to authenticated;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'products'
  ) then
    alter publication supabase_realtime add table public.products;
  end if;
end $$;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Anyone can read product images" on storage.objects;
drop policy if exists "Admins can upload product images" on storage.objects;
drop policy if exists "Admins can update product images" on storage.objects;
drop policy if exists "Admins can delete product images" on storage.objects;

create policy "Anyone can read product images"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'product-images');

create policy "Admins can upload product images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and coalesce(
    auth.jwt() -> 'app_metadata' ->> 'role',
    auth.jwt() -> 'user_metadata' ->> 'role'
  ) in ('admin', 'vendor')
);

create policy "Admins can update product images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'product-images'
  and coalesce(
    auth.jwt() -> 'app_metadata' ->> 'role',
    auth.jwt() -> 'user_metadata' ->> 'role'
  ) in ('admin', 'vendor')
)
with check (
  bucket_id = 'product-images'
  and coalesce(
    auth.jwt() -> 'app_metadata' ->> 'role',
    auth.jwt() -> 'user_metadata' ->> 'role'
  ) in ('admin', 'vendor')
);

create policy "Admins can delete product images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'product-images'
  and coalesce(
    auth.jwt() -> 'app_metadata' ->> 'role',
    auth.jwt() -> 'user_metadata' ->> 'role'
  ) in ('admin', 'vendor')
);

notify pgrst, 'reload schema';
