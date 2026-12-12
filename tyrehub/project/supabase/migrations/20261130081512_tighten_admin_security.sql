/*
# Tighten admin security — remove leftover anon update/delete access

## What this migration does
The previous admin dashboard migration added authenticated-only UPDATE/DELETE
policies but did not drop the original `public_update_*` policies on `orders`
and `payments`, and did not REVOKE the table-level UPDATE/DELETE privileges
that `anon` inherited from the original schema. This left a gap: an anonymous
visitor could still UPDATE orders and payments via the Data API.

This migration closes that gap:
1. Drops the leftover `public_update_orders` and `public_update_payments` policies.
2. REVOKEs UPDATE and DELETE from `anon` on orders, payments, order_items,
   order_status_history, and customers.
3. REVOKEs INSERT, UPDATE, and DELETE from `anon` on products (anon keeps SELECT).

`authenticated` retains full CRUD on all tables (admin dashboard).
`anon` keeps SELECT + INSERT on orders/payments/order_items/customers/status_history
(customer storefront reads + order submission) and SELECT on products.

## Important notes
1. This is a security fix — safe to re-run (DROP IF EXISTS, REVOKE is idempotent).
2. No data is modified or lost.
*/

-- Drop leftover public update policies
DROP POLICY IF EXISTS "public_update_orders" ON orders;
DROP POLICY IF EXISTS "public_update_payments" ON payments;

-- Revoke anon write privileges (keep SELECT + INSERT for storefront)
REVOKE UPDATE, DELETE ON orders FROM anon;
REVOKE UPDATE, DELETE ON order_items FROM anon;
REVOKE UPDATE, DELETE ON order_status_history FROM anon;
REVOKE UPDATE, DELETE ON payments FROM anon;
REVOKE UPDATE, DELETE ON customers FROM anon;

-- Revoke all anon write on products (anon keeps SELECT only)
REVOKE INSERT, UPDATE, DELETE ON products FROM anon;

-- Re-grant to ensure correct final state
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
