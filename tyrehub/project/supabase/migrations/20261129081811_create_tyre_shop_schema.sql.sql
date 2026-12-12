/*
# TyreHub Australia — core database schema

## Summary
Creates the full persistent data layer for the TyreHub Australia online tyre shop.
Replaces localStorage-only order storage with Supabase Postgres tables so orders,
products, customers and related records survive across sessions and devices.

## New Tables

1. **products** — the tyre catalogue (seeded from the existing static data).
   - `id` (uuid PK)
   - `slug` (text, unique) — URL-safe identifier matching the legacy static IDs (e.g. "michelin-primacy-4")
   - `name`, `brand`, `size`, `category`, `terrain`, `condition` — product attributes
   - `price`, `original_price` — AUD pricing
   - `rating`, `reviews` — aggregate display fields
   - `in_stock` (boolean)
   - `warranty_km`, `fuel_efficiency`, `wet_grip`, `noise_db` — EU/AU tyre label data
   - `features` (text[]) — bullet-point feature list
   - `description` (text)
   - `tread_depth_mm`, `load_index`, `speed_rating`
   - `tread_remaining` (int, nullable — used tyres only)
   - `created_at`, `updated_at`

2. **customers** — de-normalised customer details captured at checkout (no auth/account required).
   - `id` (uuid PK)
   - `name`, `email`, `phone`
   - `vehicle_make`, `vehicle_model`, `vehicle_year`
   - `address`, `suburb`, `state`, `postcode`
   - `delivery_preference`
   - `preferred_contact_method` — WhatsApp / Email / Messenger
   - `notes`
   - `created_at`

3. **orders** — order enquiry header records.
   - `id` (uuid PK)
   - `reference` (text, unique) — human-readable order reference (e.g. "THA-XXXX-XXXX")
   - `customer_id` (uuid FK -> customers.id)
   - `status` (text) — order lifecycle: 'request_received' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled'
   - `subtotal`, `shipping`, `total` — AUD amounts
   - `acknowledged` (boolean) — customer accepted the "request not purchase" disclaimer
   - `created_at`, `updated_at`

4. **order_items** — line items belonging to an order.
   - `id` (uuid PK)
   - `order_id` (uuid FK -> orders.id ON DELETE CASCADE)
   - `product_id` (uuid FK -> products.id, nullable — product may be deleted later)
   - `product_slug` — snapshot of product slug at time of order
   - `brand`, `name`, `size`, `condition` — snapshot of product details
   - `unit_price`, `quantity`
   - `line_total` — unit_price * quantity (stored for audit)

5. **payments** — payment records (metadata only; NO payment processing is implemented).
   - `id` (uuid PK)
   - `order_id` (uuid FK -> orders.id ON DELETE CASCADE)
   - `method` (text) — e.g. 'pending', 'bank_transfer', 'stripe' (future)
   - `amount` (numeric)
   - `status` (text) — 'pending' | 'awaiting_confirmation' | 'paid' | 'failed' | 'refunded'
   - `provider_reference` (text, nullable) — external payment ID when one exists
   - `created_at`, `updated_at`

6. **order_status_history** — audit trail of order status changes.
   - `id` (uuid PK)
   - `order_id` (uuid FK -> orders.id ON DELETE CASCADE)
   - `status` (text) — the status value set at this point in time
   - `note` (text, nullable) — optional context for the change
   - `created_at`

## Security
- Row Level Security enabled on every table.
- This is a NO-AUTH app (customers do not sign in), so all policies use `TO anon, authenticated`
  with `USING (true)` / `WITH CHECK (true)` — the data is intentionally public/shared for the
  order enquiry flow. Products are read-only public; orders/customers allow public create+read.
- Grants: `anon` and `authenticated` get SELECT on all tables; INSERT on customers, orders,
  order_items, payments, order_status_history; UPDATE on orders, payments, order_status_history.
  `service_role` gets full CRUD on all tables for future admin/edge-function use.
- No `auth.uid()` ownership checks (no user accounts exist).

## Important Notes
1. Products table is read-only from the frontend (no INSERT/UPDATE/DELETE granted to anon).
   Seeding is done in a separate migration with explicit UUIDs.
2. The `order_status_history` table gets an initial row automatically via a trigger when an
   order is inserted — see the trigger function below.
3. Payments default to status 'pending' and method 'pending' — no payment gateway is connected.
4. All timestamps use `timestamptz DEFAULT now()`.
5. Foreign keys use ON DELETE CASCADE for order_items, payments, and order_status_history so
   deleting an order cleans up its children. customer_id FK uses ON DELETE SET NULL so orders
   remain even if a customer record is removed.
*/

-- ============================================================
-- PRODUCTS
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  brand text NOT NULL,
  size text NOT NULL,
  category text NOT NULL,
  terrain text NOT NULL,
  condition text NOT NULL DEFAULT 'New',
  price numeric(10,2) NOT NULL,
  original_price numeric(10,2),
  rating numeric(2,1) DEFAULT 0,
  reviews int DEFAULT 0,
  in_stock boolean DEFAULT true,
  warranty_km int DEFAULT 0,
  fuel_efficiency text DEFAULT 'C',
  wet_grip text DEFAULT 'C',
  noise_db int DEFAULT 70,
  features text[] DEFAULT '{}',
  description text DEFAULT '',
  tread_depth_mm numeric(4,1) DEFAULT 0,
  load_index int DEFAULT 0,
  speed_rating text DEFAULT '',
  tread_remaining int,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON products TO anon, authenticated;
GRANT ALL ON products TO service_role;

DROP POLICY IF EXISTS "public_read_products" ON products;
CREATE POLICY "public_read_products" ON products FOR SELECT
TO anon, authenticated USING (true);

-- ============================================================
-- CUSTOMERS
-- ============================================================
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  vehicle_make text DEFAULT '',
  vehicle_model text DEFAULT '',
  vehicle_year text DEFAULT '',
  address text DEFAULT '',
  suburb text DEFAULT '',
  state text DEFAULT '',
  postcode text DEFAULT '',
  delivery_preference text DEFAULT '',
  preferred_contact_method text DEFAULT 'WhatsApp',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON customers TO anon, authenticated;
GRANT ALL ON customers TO service_role;

DROP POLICY IF EXISTS "public_read_customers" ON customers;
CREATE POLICY "public_read_customers" ON customers FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_customers" ON customers;
CREATE POLICY "public_insert_customers" ON customers FOR INSERT
TO anon, authenticated WITH CHECK (true);

-- ============================================================
-- ORDERS
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text UNIQUE NOT NULL,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'request_received',
  subtotal numeric(10,2) NOT NULL DEFAULT 0,
  shipping numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL DEFAULT 0,
  acknowledged boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON orders TO anon, authenticated;
GRANT ALL ON orders TO service_role;

DROP POLICY IF EXISTS "public_read_orders" ON orders;
CREATE POLICY "public_read_orders" ON orders FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_orders" ON orders;
CREATE POLICY "public_insert_orders" ON orders FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_orders" ON orders;
CREATE POLICY "public_update_orders" ON orders FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- ORDER ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_slug text NOT NULL DEFAULT '',
  brand text NOT NULL DEFAULT '',
  name text NOT NULL DEFAULT '',
  size text NOT NULL DEFAULT '',
  condition text NOT NULL DEFAULT 'New',
  unit_price numeric(10,2) NOT NULL DEFAULT 0,
  quantity int NOT NULL DEFAULT 1,
  line_total numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON order_items TO anon, authenticated;
GRANT ALL ON order_items TO service_role;

DROP POLICY IF EXISTS "public_read_order_items" ON order_items;
CREATE POLICY "public_read_order_items" ON order_items FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_order_items" ON order_items;
CREATE POLICY "public_insert_order_items" ON order_items FOR INSERT
TO anon, authenticated WITH CHECK (true);

-- ============================================================
-- PAYMENTS (metadata only — no payment processing)
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  method text NOT NULL DEFAULT 'pending',
  amount numeric(10,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  provider_reference text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON payments TO anon, authenticated;
GRANT ALL ON payments TO service_role;

DROP POLICY IF EXISTS "public_read_payments" ON payments;
CREATE POLICY "public_read_payments" ON payments FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_payments" ON payments;
CREATE POLICY "public_insert_payments" ON payments FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_payments" ON payments;
CREATE POLICY "public_update_payments" ON payments FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- ORDER STATUS HISTORY
-- ============================================================
CREATE TABLE IF NOT EXISTS order_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status text NOT NULL,
  note text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON order_status_history TO anon, authenticated;
GRANT ALL ON order_status_history TO service_role;

DROP POLICY IF EXISTS "public_read_order_status_history" ON order_status_history;
CREATE POLICY "public_read_order_status_history" ON order_status_history FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_order_status_history" ON order_status_history;
CREATE POLICY "public_insert_order_status_history" ON order_status_history FOR INSERT
TO anon, authenticated WITH CHECK (true);

-- ============================================================
-- TRIGGER: auto-create initial status history row on order insert
-- ============================================================
CREATE OR REPLACE FUNCTION fn_set_order_initial_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO order_status_history (order_id, status, note)
  VALUES (NEW.id, NEW.status, 'Order request submitted');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_order_initial_status ON orders;
CREATE TRIGGER trg_order_initial_status
AFTER INSERT ON orders
FOR EACH ROW
EXECUTE FUNCTION fn_set_order_initial_status();

REVOKE EXECUTE ON FUNCTION fn_set_order_initial_status() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION fn_set_order_initial_status() TO authenticated, anon;

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand);
CREATE INDEX IF NOT EXISTS idx_products_condition ON products(condition);
CREATE INDEX IF NOT EXISTS idx_orders_reference ON orders(reference);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_order_status_history_order_id ON order_status_history(order_id);
