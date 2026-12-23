# Supabase Setup — Bazaar Collective

Everything runs on Supabase (no Express server). Do these steps once:

## 1. Create the project (free)

1. Go to <https://supabase.com> → sign in → **New project**
2. Name it `bazaar-collective`, pick a database password, region closest to Pakistan
3. Wait ~2 minutes for provisioning

## 2. Create the database schema

1. In the project dashboard → **SQL Editor** → **New query**
2. Paste the entire contents of `supabase/schema.sql` → **Run**
3. You should see "Success" — this creates all tables, the 6-photo enforcement,
   bid validation, auction logic, and Row Level Security policies

## 3. Connect the frontend

1. Dashboard → **Settings** → **API**
2. Copy the **Project URL** and the **anon public** key
3. Paste them into `.env.local` in the project root:

```
VITE_SUPABASE_URL=https://abcdefgh.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

4. Restart the dev server (`npm run dev`)

## 4. Create your account + demo data

1. Open the site → **Login / Sign Up** → **Sign up** (use a real email —
   Supabase sends a confirmation email; or disable "Confirm email" in
   Dashboard → Authentication → Sign In / Providers for testing)
2. Back in the SQL Editor → paste `supabase/seed.sql` → **Run**
   - turns your account into a verified vendor
   - creates 3 live demo auctions with all 6 angle photos
3. Refresh the site — the products section now shows **live auctions from Supabase**

## 5. Try the full flow

- Sign up a **second account** (incognito window) → bid on an item
- Bid validation (minimum increment, auction ended, not live) is enforced
  inside Postgres by `place_bid()` — the frontend can't bypass it
- Vendor accepts the highest bid with `accept_highest_bid()` → creates the
  COD order (Trax/Endrive fields are on the `orders` table)

## Notes

- The anon key is safe to expose in the browser — Row Level Security is the
  actual protection. **Never** put the `service_role` key in the frontend.
- Real images: create a public Storage bucket called `product-images`
  (the commented SQL at the bottom of schema.sql does this) and vendors
  upload their 6 photos there instead of using URLs.
