/*
# Add availability + confirmed price columns to order_items

## What this migration does
Adds two columns to `order_items` so the admin can confirm each line item's
availability and adjust its unit price per line:
- `availability_confirmed` (boolean, default false) — admin ticks this once
  stock is verified for that specific tyre line.
- `confirmed_unit_price` (numeric, nullable) — the final agreed unit price
  for that line, if the admin adjusts it from the original `unit_price`.

## Security
No policy or grant changes — `order_items` already allows authenticated
UPDATE from the previous admin dashboard migration.
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'order_items' AND column_name = 'availability_confirmed') THEN
    ALTER TABLE order_items ADD COLUMN availability_confirmed boolean DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'order_items' AND column_name = 'confirmed_unit_price') THEN
    ALTER TABLE order_items ADD COLUMN confirmed_unit_price numeric;
  END IF;
END $$;
