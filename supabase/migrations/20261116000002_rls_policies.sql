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

