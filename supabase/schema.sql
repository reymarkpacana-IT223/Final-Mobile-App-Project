-- QuickOrder database schema.
-- Run this once in Supabase Dashboard > SQL Editor > New query > Run.

-- ---------- Products (the menu) ----------
create table if not exists public.products (
  id          bigint generated always as identity primary key,
  name        text    not null,
  description text    not null default '',
  category    text    not null default 'Meals',
  price       numeric(10, 2) not null check (price >= 0),
  emoji       text    not null default '🍽️',
  available   boolean not null default true
);

-- ---------- Orders ----------
create table if not exists public.orders (
  id            bigint generated always as identity primary key,
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  customer_name text not null,
  phone         text not null,
  address       text not null,
  latitude      double precision,
  longitude     double precision,
  notes         text not null default '',
  items         jsonb not null,           -- [{ id, name, price, emoji, quantity }]
  total         numeric(10, 2) not null check (total >= 0),
  status        text not null default 'pending',
  created_at    timestamptz not null default now()
);

create index if not exists orders_user_id_created_at_idx
  on public.orders (user_id, created_at desc);

-- ---------- Row Level Security ----------
alter table public.products enable row level security;
alter table public.orders   enable row level security;

drop policy if exists "Logged-in users can read the menu" on public.products;
create policy "Logged-in users can read the menu"
  on public.products for select
  to authenticated
  using (true);

drop policy if exists "Users can read their own orders" on public.orders;
create policy "Users can read their own orders"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own orders" on public.orders;
create policy "Users can create their own orders"
  on public.orders for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- ---------- Sample menu ----------
insert into public.products (name, description, category, price, emoji)
select * from (values
  ('Chicken Adobo Rice', 'Classic adobo with garlic rice and egg.',        'Meals',    129.00, '🍗'),
  ('Pork Sisig',         'Sizzling sisig with calamansi and chili.',      'Meals',    149.00, '🥘'),
  ('Beef Tapa',          'Sweet cured beef, garlic rice, fried egg.',     'Meals',    139.00, '🥩'),
  ('Pancit Canton',      'Stir-fried noodles with vegetables and pork.',  'Meals',     99.00, '🍜'),
  ('Lumpiang Shanghai',  '10 pcs crispy spring rolls with sweet chili.',  'Snacks',    89.00, '🥟'),
  ('French Fries',       'Crispy fries with cheese powder.',              'Snacks',    65.00, '🍟'),
  ('Halo-Halo',          'Shaved ice, ube, leche flan and sweet beans.',  'Desserts',  85.00, '🍧'),
  ('Leche Flan',         'Creamy caramel custard.',                       'Desserts',  60.00, '🍮'),
  ('Iced Tea',           'House-brewed, lightly sweetened. 16 oz.',       'Drinks',    45.00, '🧋'),
  ('Mango Shake',        'Fresh Philippine mango blended with ice.',      'Drinks',    75.00, '🥭')
) as seed(name, description, category, price, emoji)
where not exists (select 1 from public.products);
