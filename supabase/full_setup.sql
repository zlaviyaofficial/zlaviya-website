-- =============================================================================
-- Zlaviya Store - Supabase Postgres Schema Migration
-- Migration 000001: Initial Schema, Enums, Tables, Triggers, Views & Functions
-- =============================================================================

-- Enable pgcrypto for UUIDs if not already enabled
create extension if not exists "pgcrypto";

-- 1. ENUMS
do $$ begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type user_role as enum ('SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER', 'CUSTOMER');
  end if;
  if not exists (select 1 from pg_type where typname = 'order_status') then
    create type order_status as enum ('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'COMPLETED', 'CANCELLED');
  end if;
  if not exists (select 1 from pg_type where typname = 'payment_method') then
    create type payment_method as enum ('COD', 'WHATSAPP_INQUIRY', 'BANK_TRANSFER');
  end if;
  if not exists (select 1 from pg_type where typname = 'banner_position') then
    create type banner_position as enum ('HERO', 'PROMO_MIDDLE', 'PROMO_BOTTOM');
  end if;
end $$;

-- 2. SEQUENCES
create sequence if not exists order_number_seq start with 1001;

-- 3. UPDATED_AT TRIGGER FUNCTION
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- 4. PROFILES TABLE (Mirrors auth.users with RBAC role)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  role user_role not null default 'CUSTOMER',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tr_profiles_updated_at
  before update on profiles
  for each row execute function update_updated_at_column();

-- Trigger to auto-create profile on auth.users insert
create or replace function public.handle_new_user()
returns trigger as $$
declare
  user_full_name text;
  user_phone text;
  user_role_val user_role;
begin
  user_full_name := coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', '');
  user_phone := new.raw_user_meta_data->>'phone';
  
  begin
    user_role_val := coalesce((new.raw_user_meta_data->>'role')::user_role, 'CUSTOMER'::user_role);
  exception when others then
    user_role_val := 'CUSTOMER'::user_role;
  end;

  insert into public.profiles (id, full_name, phone, role)
  values (new.id, user_full_name, user_phone, user_role_val)
  on conflict (id) do update set
    full_name = excluded.full_name,
    phone = coalesce(excluded.phone, profiles.phone);
    
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. ROLE CHECK FUNCTIONS (SECURITY DEFINER to avoid RLS recursion)
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'SUPER_ADMIN'
  );
end;
$$ language plpgsql security definer stable;

create or replace function public.is_staff()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER')
  );
end;
$$ language plpgsql security definer stable;

-- 6. CATEGORIES TABLE
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  short_desc text,
  description text,
  cover_image_url text,
  cover_image_public_id text,
  thumbnail_image_url text,
  thumbnail_image_public_id text,
  display_order int not null default 0,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  spec_template jsonb not null default '[]'::jsonb,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tr_categories_updated_at
  before update on categories
  for each row execute function update_updated_at_column();

-- 7. BRANDS TABLE
create table if not exists brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  logo_public_id text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tr_brands_updated_at
  before update on brands
  for each row execute function update_updated_at_column();

-- 8. PRODUCTS TABLE
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sku text unique,
  brand_id uuid references brands(id) on delete set null,
  category_id uuid not null references categories(id) on delete restrict,
  short_desc text,
  description text,
  price numeric(12,2) not null check (price >= 0),
  sale_price numeric(12,2) check (sale_price >= 0),
  discount int,
  stock int not null default 0 check (stock >= 0),
  stock_status text not null default 'IN_STOCK',
  is_active boolean not null default true,
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  is_new_arrival boolean not null default false,
  is_offer boolean not null default false,
  specifications jsonb not null default '[]'::jsonb,
  warranty text,
  tags text[] not null default '{}'::text[],
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tr_products_updated_at
  before update on products
  for each row execute function update_updated_at_column();

-- 9. PRODUCT IMAGES TABLE
create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  url text not null,
  public_id text not null,
  is_primary boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 10. BANNERS TABLE
create table if not exists banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  description text,
  image_url text not null,
  image_public_id text,
  cta_text text default 'Shop Now',
  cta_url text default '/shop',
  position banner_position not null default 'HERO',
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tr_banners_updated_at
  before update on banners
  for each row execute function update_updated_at_column();

-- 11. ORDERS TABLE
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  customer_address text not null,
  city text not null default 'Lahore',
  subtotal numeric(12,2) not null check (subtotal >= 0),
  shipping_fee numeric(12,2) not null default 0 check (shipping_fee >= 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  total numeric(12,2) not null check (total >= 0),
  status order_status not null default 'PENDING',
  payment_method payment_method not null default 'COD',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tr_orders_updated_at
  before update on orders
  for each row execute function update_updated_at_column();

-- 12. ORDER ITEMS TABLE
create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  sku text,
  product_image_url text,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity int not null check (quantity > 0),
  total numeric(12,2) not null check (total >= 0)
);

-- 13. REVIEWS TABLE
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text,
  rating int not null check (rating >= 1 and rating <= 5),
  comment text not null,
  is_approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_user_product_unique unique (product_id, user_id)
);

create trigger tr_reviews_updated_at
  before update on reviews
  for each row execute function update_updated_at_column();

-- 14. STORE SETTINGS TABLE
create table if not exists store_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create trigger tr_store_settings_updated_at
  before update on store_settings
  for each row execute function update_updated_at_column();

-- 15. SITE CONTENT TABLE (Editable marketing copy & CMS sections)
create table if not exists site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create trigger tr_site_content_updated_at
  before update on site_content
  for each row execute function update_updated_at_column();

-- 16. CONTACT MESSAGES TABLE
create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 17. FAQS TABLE
create table if not exists faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text default 'General',
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tr_faqs_updated_at
  before update on faqs
  for each row execute function update_updated_at_column();

-- 18. ACTIVITY LOGS TABLE
create table if not exists activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_name text,
  actor_email text,
  action text not null,
  entity text,
  entity_id text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

-- 19. INDEXES
create index if not exists idx_categories_slug on categories(slug);
create index if not exists idx_categories_is_active on categories(is_active);
create index if not exists idx_brands_slug on brands(slug);
create index if not exists idx_products_slug on products(slug);
create index if not exists idx_products_sku on products(sku);
create index if not exists idx_products_category on products(category_id);
create index if not exists idx_products_brand on products(brand_id);
create index if not exists idx_products_is_active on products(is_active);
create index if not exists idx_products_is_featured on products(is_featured);
create index if not exists idx_product_images_product on product_images(product_id);
create index if not exists idx_banners_active_position on banners(is_active, position);
create index if not exists idx_orders_order_number on orders(order_number);
create index if not exists idx_orders_user_id on orders(user_id);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_order_items_order on order_items(order_id);
create index if not exists idx_reviews_product on reviews(product_id);
create index if not exists idx_reviews_approved on reviews(is_approved);

-- 20. RATINGS AGGREGATION VIEW
create or replace view product_rating_stats as
select
  product_id,
  round(avg(rating)::numeric, 1) as avg_rating,
  count(*)::int as review_count
from reviews
where is_approved = true
group by product_id;

-- 21. TRANSACTIONAL ORDER RPC FUNCTION
create or replace function public.place_order(
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_customer_address text,
  p_city text,
  p_items jsonb,
  p_payment_method text default 'COD',
  p_notes text default null,
  p_user_id uuid default null
)
returns jsonb as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_order_prefix text := 'ST-';
  v_shipping_fee numeric(12,2) := 0;
  v_free_shipping_threshold numeric(12,2) := 0;
  v_subtotal numeric(12,2) := 0;
  v_total numeric(12,2) := 0;
  v_discount numeric(12,2) := 0;
  v_item record;
  v_prod record;
  v_item_total numeric(12,2);
  v_effective_price numeric(12,2);
  v_order_result jsonb;
begin
  -- 1. Read store settings for shipping and order prefix
  begin
    select value#>>'{}' into v_order_prefix from store_settings where key = 'order_prefix';
    if v_order_prefix is null or v_order_prefix = '' then
      v_order_prefix := 'ST-';
    end if;
  exception when others then
    v_order_prefix := 'ST-';
  end;

  begin
    select (value#>>'{}')::numeric into v_shipping_fee from store_settings where key = 'shipping_fee';
    v_shipping_fee := coalesce(v_shipping_fee, 0);
  exception when others then
    v_shipping_fee := 0;
  end;

  begin
    select (value#>>'{}')::numeric into v_free_shipping_threshold from store_settings where key = 'free_shipping_threshold';
    v_free_shipping_threshold := coalesce(v_free_shipping_threshold, 0);
  exception when others then
    v_free_shipping_threshold := 0;
  end;

  -- 2. Validate items array
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Order items cannot be empty';
  end if;

  -- 3. Calculate subtotal & verify stock atomically
  for v_item in select * from jsonb_to_recordset(p_items) as x(product_id uuid, quantity int) loop
    if v_item.quantity <= 0 then
      raise exception 'Quantity must be greater than zero';
    end if;

    -- Lock product row for update
    select id, name, sku, price, sale_price, stock, is_active
    into v_prod
    from products
    where id = v_item.product_id
    for update;

    if not found then
      raise exception 'Product with ID % not found', v_item.product_id;
    end if;

    if not v_prod.is_active then
      raise exception 'Product % is currently unavailable', v_prod.name;
    end if;

    if v_prod.stock < v_item.quantity then
      raise exception 'Insufficient stock for product %. Available: %, Requested: %', v_prod.name, v_prod.stock, v_item.quantity;
    end if;

    -- Price validation: use sale_price if valid, otherwise regular price
    if v_prod.sale_price is not null and v_prod.sale_price < v_prod.price then
      v_effective_price := v_prod.sale_price;
    else
      v_effective_price := v_prod.price;
    end if;

    v_item_total := v_effective_price * v_item.quantity;
    v_subtotal := v_subtotal + v_item_total;

    -- Decrement stock atomically
    update products
    set stock = stock - v_item.quantity,
        stock_status = case when (stock - v_item.quantity) <= 0 then 'OUT_OF_STOCK' else 'IN_STOCK' end
    where id = v_item.product_id;
  end loop;

  -- 4. Calculate shipping fee
  if v_free_shipping_threshold > 0 and v_subtotal >= v_free_shipping_threshold then
    v_shipping_fee := 0;
  end if;

  v_total := v_subtotal + v_shipping_fee - v_discount;

  -- 5. Generate formatted unique order number
  v_order_number := v_order_prefix || to_char(now(), 'YYYY') || '-' || lpad(nextval('order_number_seq')::text, 4, '0');

  -- 6. Insert Order
  insert into orders (
    order_number,
    user_id,
    customer_name,
    customer_email,
    customer_phone,
    customer_address,
    city,
    subtotal,
    shipping_fee,
    discount,
    total,
    status,
    payment_method,
    notes
  ) values (
    v_order_number,
    p_user_id,
    p_customer_name,
    p_customer_email,
    p_customer_phone,
    p_customer_address,
    coalesce(p_city, 'Lahore'),
    v_subtotal,
    v_shipping_fee,
    v_discount,
    v_total,
    'PENDING',
    p_payment_method::payment_method,
    p_notes
  ) returning id into v_order_id;

  -- 7. Insert Order Items (re-query product info for snapshot)
  for v_item in select * from jsonb_to_recordset(p_items) as x(product_id uuid, quantity int) loop
    select p.name, p.sku, p.price, p.sale_price,
           coalesce((select pi.url from product_images pi where pi.product_id = p.id order by pi.is_primary desc, pi.sort_order asc limit 1), null) as img_url
    into v_prod
    from products p
    where p.id = v_item.product_id;

    if v_prod.sale_price is not null and v_prod.sale_price < v_prod.price then
      v_effective_price := v_prod.sale_price;
    else
      v_effective_price := v_prod.price;
    end if;

    insert into order_items (
      order_id,
      product_id,
      product_name,
      sku,
      product_image_url,
      unit_price,
      quantity,
      total
    ) values (
      v_order_id,
      v_item.product_id,
      v_prod.name,
      v_prod.sku,
      v_prod.img_url,
      v_effective_price,
      v_item.quantity,
      v_effective_price * v_item.quantity
    );
  end loop;

  -- 8. Return created order summary
  select jsonb_build_object(
    'id', o.id,
    'orderNumber', o.order_number,
    'customerName', o.customer_name,
    'customerEmail', o.customer_email,
    'customerPhone', o.customer_phone,
    'subtotal', o.subtotal,
    'shippingFee', o.shipping_fee,
    'discount', o.discount,
    'total', o.total,
    'status', o.status,
    'paymentMethod', o.payment_method
  ) into v_order_result
  from orders o
  where o.id = v_order_id;

  return v_order_result;
end;
$$ language plpgsql security definer;

-- =============================================================================
-- Zlaviya Store - Supabase Postgres Schema Migration
-- Migration 000002: Row Level Security (RLS) Policies on Every Table
-- =============================================================================

-- Enable Row Level Security on ALL tables
alter table profiles enable row level security;
alter table categories enable row level security;
alter table brands enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table banners enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table reviews enable row level security;
alter table store_settings enable row level security;
alter table site_content enable row level security;
alter table contact_messages enable row level security;
alter table faqs enable row level security;
alter table activity_logs enable row level security;

-- =============================================================================
-- 1. PROFILES POLICIES
-- =============================================================================
drop policy if exists "Users view own profile" on profiles;
create policy "Users view own profile" on profiles
  for select using (auth.uid() = id or public.is_staff());

drop policy if exists "Users update own profile without role escalation" on profiles;
create policy "Users update own profile without role escalation" on profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and (role = (select role from profiles where id = auth.uid()) or public.is_admin())
  );

drop policy if exists "Super admins manage all profiles" on profiles;
create policy "Super admins manage all profiles" on profiles
  for all using (public.is_admin());

-- =============================================================================
-- 2. CATEGORIES POLICIES
-- =============================================================================
drop policy if exists "Public view active categories" on categories;
create policy "Public view active categories" on categories
  for select using (is_active = true or public.is_staff());

drop policy if exists "Staff manage categories" on categories;
create policy "Staff manage categories" on categories
  for all using (public.is_staff());

-- =============================================================================
-- 3. BRANDS POLICIES
-- =============================================================================
drop policy if exists "Public view active brands" on brands;
create policy "Public view active brands" on brands
  for select using (is_active = true or public.is_staff());

drop policy if exists "Staff manage brands" on brands;
create policy "Staff manage brands" on brands
  for all using (public.is_staff());

-- =============================================================================
-- 4. PRODUCTS POLICIES
-- =============================================================================
drop policy if exists "Public view active products" on products;
create policy "Public view active products" on products
  for select using (is_active = true or public.is_staff());

drop policy if exists "Staff manage products" on products;
create policy "Staff manage products" on products
  for all using (public.is_staff());

-- =============================================================================
-- 5. PRODUCT IMAGES POLICIES
-- =============================================================================
drop policy if exists "Public view product images" on product_images;
create policy "Public view product images" on product_images
  for select using (
    exists (
      select 1 from products
      where products.id = product_images.product_id
      and (products.is_active = true or public.is_staff())
    )
  );

drop policy if exists "Staff manage product images" on product_images;
create policy "Staff manage product images" on product_images
  for all using (public.is_staff());

-- =============================================================================
-- 6. BANNERS POLICIES
-- =============================================================================
drop policy if exists "Public view active banners" on banners;
create policy "Public view active banners" on banners
  for select using (is_active = true or public.is_staff());

drop policy if exists "Staff manage banners" on banners;
create policy "Staff manage banners" on banners
  for all using (public.is_staff());

-- =============================================================================
-- 7. ORDERS POLICIES
-- =============================================================================
drop policy if exists "Customers view own orders" on orders;
create policy "Customers view own orders" on orders
  for select using (
    (auth.uid() is not null and user_id = auth.uid())
    or public.is_staff()
  );

drop policy if exists "Staff update orders" on orders;
create policy "Staff update orders" on orders
  for update using (public.is_staff());

-- Note: Customer order insertions are performed via the transactional place_order RPC

-- =============================================================================
-- 8. ORDER ITEMS POLICIES
-- =============================================================================
drop policy if exists "Customers view own order items" on order_items;
create policy "Customers view own order items" on order_items
  for select using (
    exists (
      select 1 from orders
      where orders.id = order_items.order_id
      and ((auth.uid() is not null and orders.user_id = auth.uid()) or public.is_staff())
    )
  );

drop policy if exists "Staff manage order items" on order_items;
create policy "Staff manage order items" on order_items
  for all using (public.is_staff());

-- =============================================================================
-- 9. REVIEWS POLICIES
-- =============================================================================
drop policy if exists "Public view approved reviews" on reviews;
create policy "Public view approved reviews" on reviews
  for select using (is_approved = true or public.is_staff());

drop policy if exists "Authenticated customers submit review" on reviews;
create policy "Authenticated customers submit review" on reviews
  for insert with check (auth.uid() is not null and user_id = auth.uid());

drop policy if exists "Staff moderate reviews" on reviews;
create policy "Staff moderate reviews" on reviews
  for all using (public.is_staff());

-- =============================================================================
-- 10. STORE SETTINGS POLICIES
-- =============================================================================
drop policy if exists "Public view store settings" on store_settings;
create policy "Public view store settings" on store_settings
  for select using (true);

drop policy if exists "Staff manage store settings" on store_settings;
create policy "Staff manage store settings" on store_settings
  for all using (public.is_staff());

-- =============================================================================
-- 11. SITE CONTENT POLICIES
-- =============================================================================
drop policy if exists "Public view site content" on site_content;
create policy "Public view site content" on site_content
  for select using (true);

drop policy if exists "Staff manage site content" on site_content;
create policy "Staff manage site content" on site_content
  for all using (public.is_staff());

-- =============================================================================
-- 12. CONTACT MESSAGES POLICIES
-- =============================================================================
drop policy if exists "Public submit contact messages" on contact_messages;
create policy "Public submit contact messages" on contact_messages
  for insert with check (true);

drop policy if exists "Staff manage contact messages" on contact_messages;
create policy "Staff manage contact messages" on contact_messages
  for all using (public.is_staff());

-- =============================================================================
-- 13. FAQS POLICIES
-- =============================================================================
drop policy if exists "Public view active faqs" on faqs;
create policy "Public view active faqs" on faqs
  for select using (is_active = true or public.is_staff());

drop policy if exists "Staff manage faqs" on faqs;
create policy "Staff manage faqs" on faqs
  for all using (public.is_staff());

-- =============================================================================
-- 14. ACTIVITY LOGS POLICIES
-- =============================================================================
drop policy if exists "Staff insert activity logs" on activity_logs;
create policy "Staff insert activity logs" on activity_logs
  for insert with check (public.is_staff());

drop policy if exists "Admins view activity logs" on activity_logs;
create policy "Admins view activity logs" on activity_logs
  for select using (public.is_admin());

