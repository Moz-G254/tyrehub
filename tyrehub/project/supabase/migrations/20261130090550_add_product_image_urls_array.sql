/*
# Multiple product images — add image_urls array column

## What this migration does
Adds an `image_urls` column (text array, nullable) to the `products` table so
each tyre can store multiple product photo URLs. This complements the existing
single `image_url` column — the admin will use `image_urls` going forward, and
the old `image_url` is kept for backward compatibility.

## Columns added
### products
- `image_urls` (text[], nullable) — array of public URLs to product images in
  Supabase Storage. The first image is the primary/hero image.

## Security
No policy or grant changes — `products` already allows authenticated CRUD
and public SELECT from previous migrations.
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'products' AND column_name = 'image_urls') THEN
    ALTER TABLE products ADD COLUMN image_urls text[] DEFAULT '{}';
  END IF;
END $$;
