import { useEffect, useState } from 'react';
import { tyres as staticTyres, type Tyre } from '@/data/tyres';
import { fetchProducts, type ProductRow } from '@/db';
import { isSupabaseConfigured } from '@/supabase';

function dbRowToTyreMap(rows: ProductRow[]): Map<string, ProductRow> {
  const map = new Map<string, ProductRow>();
  for (const row of rows) {
    map.set(row.slug, row);
  }
  return map;
}

function mergeProducts(dbRows: ProductRow[]): Tyre[] {
  const dbMap = dbRowToTyreMap(dbRows);

  // Start with static tyres, override with DB data where available
  const merged: Tyre[] = staticTyres.map((t) => {
    const db = dbMap.get(t.id);
    if (!db) return t;

    const dbImageUrls = db.image_urls ?? [];
    const legacyUrl = db.image_url;
    const imageUrls = legacyUrl && !dbImageUrls.includes(legacyUrl)
      ? [legacyUrl, ...dbImageUrls]
      : dbImageUrls;

    return {
      id: db.slug,
      name: db.name,
      brand: db.brand,
      size: db.size,
      category: db.category as Tyre['category'],
      terrain: db.terrain as Tyre['terrain'],
      condition: db.condition as Tyre['condition'],
      price: Number(db.price),
      originalPrice: db.original_price != null ? Number(db.original_price) : undefined,
      rating: Number(db.rating),
      reviews: db.reviews,
      inStock: db.in_stock ?? true,
      warrantyKm: db.warranty_km,
      fuelEfficiency: db.fuel_efficiency as Tyre['fuelEfficiency'],
      wetGrip: db.wet_grip as Tyre['wetGrip'],
      noiseDb: db.noise_db,
      features: db.features ?? [],
      description: db.description,
      treadDepthMm: Number(db.tread_depth_mm),
      loadIndex: db.load_index,
      speedRating: db.speed_rating,
      treadRemaining: db.tread_remaining ?? undefined,
      imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
    };
  });

  // Add any DB products that don't exist in static data
  for (const row of dbRows) {
    if (!staticTyres.some((t) => t.id === row.slug)) {
      const dbImageUrls = row.image_urls ?? [];
      const legacyUrl = row.image_url;
      const imageUrls = legacyUrl && !dbImageUrls.includes(legacyUrl)
        ? [legacyUrl, ...dbImageUrls]
        : dbImageUrls;

      merged.push({
        id: row.slug,
        name: row.name,
        brand: row.brand,
        size: row.size,
        category: row.category as Tyre['category'],
        terrain: row.terrain as Tyre['terrain'],
        condition: row.condition as Tyre['condition'],
        price: Number(row.price),
        originalPrice: row.original_price != null ? Number(row.original_price) : undefined,
        rating: Number(row.rating),
        reviews: row.reviews,
        inStock: row.in_stock ?? true,
        warrantyKm: row.warranty_km,
        fuelEfficiency: row.fuel_efficiency as Tyre['fuelEfficiency'],
        wetGrip: row.wet_grip as Tyre['wetGrip'],
        noiseDb: row.noise_db,
        features: row.features ?? [],
        description: row.description,
        treadDepthMm: Number(row.tread_depth_mm),
        loadIndex: row.load_index,
        speedRating: row.speed_rating,
        treadRemaining: row.tread_remaining ?? undefined,
        imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
      });
    }
  }

  return merged;
}

export function useProducts() {
  const [products, setProducts] = useState<Tyre[]>(staticTyres);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setProducts(staticTyres);
      setLoading(false);
      return;
    }

    let cancelled = false;

    fetchProducts()
      .then((rows) => {
        if (cancelled) return;
        if (rows.length > 0) {
          setProducts(mergeProducts(rows));
        } else {
          setProducts(staticTyres);
        }
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Failed to load products';
        setError(msg);
        setProducts(staticTyres);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { products, loading, error };
}

export function useProductBySlug(slug: string | undefined) {
  const { products, loading, error } = useProducts();
  const product = slug ? products.find((p) => p.id === slug) : undefined;
  return { product, loading, error };
}
