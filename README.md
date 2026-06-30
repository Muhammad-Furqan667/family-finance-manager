# Family Finance Manager

A simple, private, multi-family household income & expense tracker built with React + React Router + Context API + plain CSS, backed by Supabase. Username/password only — no email anywhere in the product.

## 1. Create a Supabase project

1. Go to https://supabase.com and create a new project.
2. In the SQL Editor, paste the contents of `supabase/schema.sql` and run it. This creates all tables, indexes, RLS policies, and helper functions (including default category seeding).
3. In Project Settings → API, copy your **Project URL** and **anon public key**.
4. In Authentication → Providers, make sure **Email** sign-in is enabled (it's used internally to power username/password auth — see notes below) and turn **OFF** "Confirm email" under Authentication → Settings → Email Auth, since this app never sends or checks email.

## 2. Configure the frontend

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

## 3. Install & run

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## How username-only auth works

Supabase Auth is built around email/password under the hood. To give users a pure username experience (no email field anywhere, no verification emails), the app:

- Generates a synthetic, never-shown email like `ahmed123@familyfinance-internal.com` from the chosen username at signup.
- Looks up that synthetic email by username (via a `security definer` SQL function) at login time, then calls Supabase's normal `signInWithPassword`.
- Enforces username uniqueness through a unique constraint on `profiles.username` plus a pre-check RPC.

Because of this, "Confirm email" must be turned off in your Supabase project (step 1.4 above), or new accounts won't be immediately usable.

## Roles & permissions

- **Admin**: full visibility and control over the family's data — all transactions, members, categories, Excel export, settings.
- **Member**: can add/view/edit/delete only their own transactions.

Every table is protected with Postgres Row Level Security scoped to `family_id`, so no family can ever see another family's data, even if someone tampers with the frontend or URLs.

## Project structure

```
src/
  components/   reusable UI building blocks
  pages/        route-level pages
  layouts/      app shell (sidebar + navbar + footer)
  context/      AuthContext, DataContext
  hooks/        useTransactionFilters
  services/     Supabase data-access functions (auth, transactions, categories, members)
  supabase/     Supabase client setup
  utils/        validation, date filters, Excel export
  styles/       global.css (design tokens)
supabase/
  schema.sql    full database schema + RLS policies
```

## Excel export

Admins can download all currently-filtered transactions as `.xlsx` from the Transactions page, including Date, Type, Category, Title, Amount, Notes, and Created By.
