/*
# Product images — column + storage bucket

## What this migration does
1. Adds an `image_url` column (text, nullable) to the `products` table so each
   tyre can store a URL to a product photo.
2. Creates a Supabase Storage bucket `product-images` (public read, authenticated
   upload/update/delete) for admins to upload real tyre photos.

## Columns added
### products
- `image_url` (text, nullable) — public URL of the product image in storage.
  When null, the storefront falls back to the default tyre icon.

## Storage bucket
- Name: `product-images`
- Public: true (anyone can view the images — needed for the storefront)
- Upload/Update/Delete: authenticated only (admin must be signed in)

## Security
- The bucket is publicly readable so the storefront can display images
  without authentication.
- Only authenticated users (signed-in admins) can upload, update, or delete
  images — matching the products table RLS policy pattern.
*/

-- Add image_url column
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'public' AND table_name = 'products' AND column_name = 'image_url') THEN
    ALTER TABLE products ADD COLUMN image_url text;
  END IF;
END $$;

-- Create the storage bucket (idempotent)
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name,
    public = EXCLUDED.public;

-- Public read: anyone can view product images
DROP POLICY IF EXISTS "public_read_product_images" ON storage.objects;
CREATE POLICY "public_read_product_images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'product-images');

-- Authenticated upload: only signed-in admins can upload
DROP POLICY IF EXISTS "auth_insert_product_images" ON storage.objects;
CREATE POLICY "auth_insert_product_images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images');

-- Authenticated update: only signed-in admins can replace images
DROP POLICY IF EXISTS "auth_update_product_images" ON storage.objects;
CREATE POLICY "auth_update_product_images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'product-images')
  WITH CHECK (bucket_id = 'product-images');

-- Authenticated delete: only signed-in admins can remove images
DROP POLICY IF EXISTS "auth_delete_product_images" ON storage.objects;
CREATE POLICY "auth_delete_product_images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images');
