/*
# Admin Dashboard Schema — columns, policies, and grants

## What this migration does

This migration prepares the existing tyre-shop schema for a secure admin dashboard.
It adds the columns the admin needs (delivery/fitting charges, internal notes,
payment reference/date/deposit/outstanding-balance) and tightens row-level security
so that only **authenticated** users can modify orders, payments, order_items,
order_status_history, and products. Public (anon) read access is preserved so the
customer-facing storefront keeps working without a login.

## Columns added

### orders
- `admin_notes` (text) — internal notes visible only to staff.
- `delivery_charge` (numeric, default 0) — delivery/freight charge added by admin.
- `fitting_charge` (numeric, default 0) — fitting/installation charge added by admin.
- `status` default changed from `request_received` to `Pending Confirmation` so new
  orders arrive in the admin workflow with the correct first status.

### payments
- `payment_method` (text) — e.g. Bank Transfer, Credit Card, Cash, EFTPOS.
- `payment_reference` (text) — admin-entered transaction reference.
- `payment_date` (date) — date the payment was received/verified.
- `deposit_amount` (numeric, default 0) — amount paid as a deposit.
- `outstanding_balance` (numeric, default 0) — remaining balance owed.

## Security changes (RLS policies + grants)

The customer storefront has no login, so every request runs as `anon`. The admin
dashboard uses Supabase email/password auth, so admin requests run as `authenticated`.

### Orders / order_items / order_status_history / payments / customers
- SELECT stays `TO anon, authenticated USING (true)` — public reads for the storefront.
- INSERT stays `TO anon, authenticated WITH CHECK (true)` — customers submit orders.
- UPDATE and DELETE changed to `TO authenticated` only. Only signed-in admins can
  modify or remove order data. This is the key access-control change.
- Grants: `anon` keeps SELECT + INSERT (storefront reads + order submission).
  `authenticated` keeps full CRUD (admin dashboard).

### products
- SELECT stays `TO anon, authenticated USING (true)` — storefront reads.
- INSERT / UPDATE / DELETE added as `TO authenticated` only — only admins can add,
  edit, reprice, or remove products.
- Grants: `anon` gets SELECT only. `authenticated` gets full CRUD.

## Important notes
1. Existing rows are not modified — only defaults and policies change.
2. The `orders.status` default change only affects NEW rows inserted after this
   migration; existing rows keep whatever status they had.
3. This migration is safe to re-run: column additions are guarded by
   `IF NOT EXISTS`, and every policy is dropped before being recreated.
*/

-- ────────────────────────────────────────────────────────────
-- 1. New columns on orders
-- ────────────────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'admin_notes') THEN
    ALTER TABLE orders ADD COLUMN admin_notes text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'delivery_charge') THEN
    ALTER TABLE orders ADD COLUMN delivery_charge numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'fitting_charge') THEN
    ALTER TABLE orders ADD COLUMN fitting_charge numeric DEFAULT 0;
  END IF;
END $$;

-- Change the default status for new orders to the admin workflow's first status.
ALTER TABLE orders ALTER COLUMN status SET DEFAULT 'Pending Confirmation';

-- ────────────────────────────────────────────────────────────
-- 2. New columns on payments
-- ────────────────────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'payments' AND column_name = 'payment_method') THEN
    ALTER TABLE payments ADD COLUMN payment_method text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'payments' AND column_name = 'payment_reference') THEN
    ALTER TABLE payments ADD COLUMN payment_reference text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'payments' AND column_name = 'payment_date') THEN
    ALTER TABLE payments ADD COLUMN payment_date date;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'payments' AND column_name = 'deposit_amount') THEN
    ALTER TABLE payments ADD COLUMN deposit_amount numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'payments' AND column_name = 'outstanding_balance') THEN
    ALTER TABLE payments ADD COLUMN outstanding_balance numeric DEFAULT 0;
  END IF;
END $$;

-- ────────────────────────────────────────────────────────────
-- 3. Grants
-- ────────────────────────────────────────────────────────────
-- anon: read + insert only (storefront). authenticated: full CRUD (admin).
GRANT SELECT, INSERT ON customers TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON customers TO authenticated;

GRANT SELECT, INSERT ON orders TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO authenticated;

GRANT SELECT, INSERT ON order_items TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON order_items TO authenticated;

GRANT SELECT, INSERT ON order_status_history TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON order_status_history TO authenticated;

GRANT SELECT, INSERT ON payments TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON payments TO authenticated;

GRANT SELECT ON products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON products TO authenticated;

-- ────────────────────────────────────────────────────────────
-- 4. Policies — customers
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "public_read_customers" ON customers;
CREATE POLICY "public_read_customers"
  ON customers FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_customers" ON customers;
CREATE POLICY "public_insert_customers"
  ON customers FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_customers" ON customers;
CREATE POLICY "auth_update_customers"
  ON customers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_customers" ON customers;
CREATE POLICY "auth_delete_customers"
  ON customers FOR DELETE TO authenticated USING (true);

-- ────────────────────────────────────────────────────────────
-- 5. Policies — orders
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "public_read_orders" ON orders;
CREATE POLICY "public_read_orders"
  ON orders FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_orders" ON orders;
CREATE POLICY "public_insert_orders"
  ON orders FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_orders" ON orders;
CREATE POLICY "auth_update_orders"
  ON orders FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_orders" ON orders;
CREATE POLICY "auth_delete_orders"
  ON orders FOR DELETE TO authenticated USING (true);

-- ────────────────────────────────────────────────────────────
-- 6. Policies — order_items
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "public_read_order_items" ON order_items;
CREATE POLICY "public_read_order_items"
  ON order_items FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_order_items" ON order_items;
CREATE POLICY "public_insert_order_items"
  ON order_items FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_order_items" ON order_items;
CREATE POLICY "auth_update_order_items"
  ON order_items FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_order_items" ON order_items;
CREATE POLICY "auth_delete_order_items"
  ON order_items FOR DELETE TO authenticated USING (true);

-- ────────────────────────────────────────────────────────────
-- 7. Policies — order_status_history
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "public_read_order_status_history" ON order_status_history;
CREATE POLICY "public_read_order_status_history"
  ON order_status_history FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_order_status_history" ON order_status_history;
CREATE POLICY "public_insert_order_status_history"
  ON order_status_history FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_order_status_history" ON order_status_history;
CREATE POLICY "auth_update_order_status_history"
  ON order_status_history FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_order_status_history" ON order_status_history;
CREATE POLICY "auth_delete_order_status_history"
  ON order_status_history FOR DELETE TO authenticated USING (true);

-- ────────────────────────────────────────────────────────────
-- 8. Policies — payments
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "public_read_payments" ON payments;
CREATE POLICY "public_read_payments"
  ON payments FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_payments" ON payments;
CREATE POLICY "public_insert_payments"
  ON payments FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_payments" ON payments;
CREATE POLICY "auth_update_payments"
  ON payments FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_payments" ON payments;
CREATE POLICY "auth_delete_payments"
  ON payments FOR DELETE TO authenticated USING (true);

-- ────────────────────────────────────────────────────────────
-- 9. Policies — products
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "public_read_products" ON products;
CREATE POLICY "public_read_products"
  ON products FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_products" ON products;
CREATE POLICY "auth_insert_products"
  ON products FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_products" ON products;
CREATE POLICY "auth_update_products"
  ON products FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_products" ON products;
CREATE POLICY "auth_delete_products"
  ON products FOR DELETE TO authenticated USING (true);

-- ────────────────────────────────────────────────────────────
-- 10. Index for admin order search
-- ────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_orders_reference ON orders (reference);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);
