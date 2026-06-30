-- =====================================================================
-- Family Finance Manager - Database Schema
-- =====================================================================
-- Run this entire file in the Supabase SQL Editor on a fresh project.
--
-- Notes on authentication:
-- This app uses USERNAME + PASSWORD only. Supabase Auth requires an
-- email-shaped identifier internally, so the frontend generates a
-- synthetic email such as "ahmed123@familyfinance-internal.com" from the
-- username. The user never sees or enters an email. Real uniqueness
-- and lookup is done through the "username" column below.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. FAMILIES
-- ---------------------------------------------------------------------
create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. PROFILES (one row per auth user)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  family_id uuid not null references public.families(id) on delete cascade,
  full_name text not null,
  username text not null unique,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_family_id on public.profiles(family_id);
create index if not exists idx_profiles_username on public.profiles(username);

-- ---------------------------------------------------------------------
-- 3. INCOME CATEGORIES
-- ---------------------------------------------------------------------
create table if not exists public.income_categories (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (family_id, name)
);

create index if not exists idx_income_categories_family_id on public.income_categories(family_id);

-- ---------------------------------------------------------------------
-- 4. EXPENSE CATEGORIES
-- ---------------------------------------------------------------------
create table if not exists public.expense_categories (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (family_id, name)
);

create index if not exists idx_expense_categories_family_id on public.expense_categories(family_id);

-- ---------------------------------------------------------------------
-- 5. TRANSACTIONS
-- ---------------------------------------------------------------------
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  category_id uuid, -- references income_categories or expense_categories depending on type
  title text not null,
  amount numeric(12, 2) not null check (amount > 0),
  notes text,
  transaction_date date not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_family_id on public.transactions(family_id);
create index if not exists idx_transactions_user_id on public.transactions(user_id);
create index if not exists idx_transactions_date on public.transactions(transaction_date);
create index if not exists idx_transactions_type on public.transactions(type);

-- =====================================================================
-- HELPER FUNCTIONS (security definer, used inside RLS policies)
-- =====================================================================

create or replace function public.current_family_id()
returns uuid
language sql
security definer
stable
as $$
  select family_id from public.profiles where id = auth.uid();
$$;

create or replace function public.current_role()
returns text
language sql
security definer
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select coalesce((select role from public.profiles where id = auth.uid()) = 'admin', false);
$$;

-- =====================================================================
-- ENABLE ROW LEVEL SECURITY
-- =====================================================================
alter table public.families enable row level security;
alter table public.profiles enable row level security;
alter table public.income_categories enable row level security;
alter table public.expense_categories enable row level security;
alter table public.transactions enable row level security;

-- ---------------------------------------------------------------------
-- FAMILIES POLICIES
-- ---------------------------------------------------------------------
-- Anyone authenticated may insert a family ONLY during registration flow
-- (the app inserts the family row and the first admin profile in the
-- same transaction-like sequence). Reading/updating is restricted to
-- members of that family.
create policy "families_insert_anyone_authenticated"
  on public.families for insert
  to authenticated
  with check (true);

create policy "families_select_own"
  on public.families for select
  to authenticated
  using (
    id = public.current_family_id()
    or not exists (
      select 1 from public.profiles p where p.family_id = families.id
    )
  );

create policy "families_update_admin_only"
  on public.families for update
  to authenticated
  using (id = public.current_family_id() and public.is_admin());

-- ---------------------------------------------------------------------
-- PROFILES POLICIES
-- ---------------------------------------------------------------------
-- A user may insert their OWN profile row (id = auth.uid()) during
-- registration, or an admin may insert profiles for new members in
-- their own family.
create policy "profiles_insert_self_or_admin"
  on public.profiles for insert
  to authenticated
  with check (
    id = auth.uid()
    or (family_id = public.current_family_id() and public.is_admin())
  );

create policy "profiles_select_same_family"
  on public.profiles for select
  to authenticated
  using (family_id = public.current_family_id());

create policy "profiles_update_self_or_admin"
  on public.profiles for update
  to authenticated
  using (
    id = auth.uid()
    or (family_id = public.current_family_id() and public.is_admin())
  );

create policy "profiles_delete_admin_only"
  on public.profiles for delete
  to authenticated
  using (family_id = public.current_family_id() and public.is_admin() and id <> auth.uid());

-- ---------------------------------------------------------------------
-- INCOME / EXPENSE CATEGORIES POLICIES
-- ---------------------------------------------------------------------
create policy "income_categories_select_same_family"
  on public.income_categories for select
  to authenticated
  using (family_id = public.current_family_id());

create policy "income_categories_admin_write"
  on public.income_categories for insert
  to authenticated
  with check (family_id = public.current_family_id() and public.is_admin());

create policy "income_categories_admin_update"
  on public.income_categories for update
  to authenticated
  using (family_id = public.current_family_id() and public.is_admin());

create policy "income_categories_admin_delete"
  on public.income_categories for delete
  to authenticated
  using (family_id = public.current_family_id() and public.is_admin());

create policy "expense_categories_select_same_family"
  on public.expense_categories for select
  to authenticated
  using (family_id = public.current_family_id());

create policy "expense_categories_admin_write"
  on public.expense_categories for insert
  to authenticated
  with check (family_id = public.current_family_id() and public.is_admin());

create policy "expense_categories_admin_update"
  on public.expense_categories for update
  to authenticated
  using (family_id = public.current_family_id() and public.is_admin());

create policy "expense_categories_admin_delete"
  on public.expense_categories for delete
  to authenticated
  using (family_id = public.current_family_id() and public.is_admin());

-- ---------------------------------------------------------------------
-- TRANSACTIONS POLICIES
-- ---------------------------------------------------------------------
-- SELECT: Admin sees every transaction in the family. Members see only
-- their own transactions.
create policy "transactions_select_admin_all_member_own"
  on public.transactions for select
  to authenticated
  using (
    family_id = public.current_family_id()
    and (public.is_admin() or user_id = auth.uid())
  );

-- INSERT: any family member can insert a transaction for themselves,
-- inside their own family.
create policy "transactions_insert_own_family"
  on public.transactions for insert
  to authenticated
  with check (family_id = public.current_family_id() and user_id = auth.uid());

-- UPDATE: Admin can update any transaction in the family. Members can
-- update only their own.
create policy "transactions_update_admin_all_member_own"
  on public.transactions for update
  to authenticated
  using (
    family_id = public.current_family_id()
    and (public.is_admin() or user_id = auth.uid())
  );

-- DELETE: Admin can delete any transaction in the family. Members can
-- delete only their own.
create policy "transactions_delete_admin_all_member_own"
  on public.transactions for delete
  to authenticated
  using (
    family_id = public.current_family_id()
    and (public.is_admin() or user_id = auth.uid())
  );

-- =====================================================================
-- DEFAULT CATEGORY SEEDING FUNCTION
-- =====================================================================
-- Called by the frontend right after a new family + admin profile are
-- created, to populate default income/expense categories for that
-- family only.
create or replace function public.seed_default_categories(p_family_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  insert into public.income_categories (family_id, name) values
    (p_family_id, 'Salary'),
    (p_family_id, 'Business'),
    (p_family_id, 'Freelancing'),
    (p_family_id, 'Investment'),
    (p_family_id, 'House Rent'),
    (p_family_id, 'Gift'),
    (p_family_id, 'Other')
  on conflict (family_id, name) do nothing;

  insert into public.expense_categories (family_id, name) values
    (p_family_id, 'Electricity Bill'),
    (p_family_id, 'Gas Bill'),
    (p_family_id, 'Water Bill'),
    (p_family_id, 'Internet'),
    (p_family_id, 'Groceries'),
    (p_family_id, 'Kitchen'),
    (p_family_id, 'Medicine'),
    (p_family_id, 'Fuel'),
    (p_family_id, 'School Fee'),
    (p_family_id, 'Kids Expense'),
    (p_family_id, 'Shopping'),
    (p_family_id, 'Travel'),
    (p_family_id, 'Other')
  on conflict (family_id, name) do nothing;
end;
$$;

-- =====================================================================
-- TRANSACTION CATEGORY VALIDATION TRIGGER
-- =====================================================================
-- Enforces that a transaction's category_id actually belongs to the 
-- same family as the transaction itself (enforcing that members can only 
-- select family categories created by their admin).
create or replace function public.check_transaction_category()
returns trigger
language plpgsql
security definer
as $$
begin
  if new.category_id is not null then
    if new.type = 'income' then
      if not exists (
        select 1 from public.income_categories 
        where id = new.category_id and family_id = new.family_id
      ) then
        raise exception 'Invalid income category for this family';
      end if;
    elsif new.type = 'expense' then
      if not exists (
        select 1 from public.expense_categories 
        where id = new.category_id and family_id = new.family_id
      ) then
        raise exception 'Invalid expense category for this family';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create trigger check_transaction_category_trigger
before insert or update on public.transactions
for each row execute procedure public.check_transaction_category();

-- =====================================================================
-- USERNAME LOOKUP FUNCTION (used by the login screen)
-- =====================================================================
-- Public, read-only, returns nothing sensitive — only whether a
-- username exists and is used to build the synthetic login email.
-- Marked security definer + restricted to anon/authenticated so the
-- login screen can map "username" -> internal email before calling
-- supabase.auth.signInWithPassword().
create or replace function public.get_auth_email_for_username(p_username text)
returns table(auth_email text)
language sql
security definer
stable
as $$
  select au.email
  from public.profiles p
  join auth.users au on au.id = p.id
  where lower(p.username) = lower(p_username)
  limit 1;
$$;

grant execute on function public.get_auth_email_for_username(text) to anon, authenticated;
grant execute on function public.seed_default_categories(uuid) to authenticated;

-- =====================================================================
-- USERNAME AVAILABILITY CHECK FUNCTION (used during registration)
-- =====================================================================
create or replace function public.is_username_available(p_username text)
returns boolean
language sql
security definer
stable
as $$
  select not exists (
    select 1 from public.profiles where lower(username) = lower(p_username)
  );
$$;

grant execute on function public.is_username_available(text) to anon, authenticated;

-- =====================================================================
-- END OF SCHEMA
-- =====================================================================
