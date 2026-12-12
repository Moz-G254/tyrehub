import { useEffect, useState } from 'react';
import { ArrowLeft, Save, Loader2, AlertCircle, Upload, ImageIcon, X } from 'lucide-react';
import { useRouter, Link } from '@/router';
import {
  fetchAdminProductById, createProduct, updateProduct,
  uploadProductImage, deleteProductImageByUrl, deleteAllProductImages,
} from '@/admin/db';
import type { ProductInput } from '@/admin/types';
import type { ProductRow } from '@/db';
import { supabase } from '@/supabase';

interface Props {
  productId: string | null;
}

const EMPTY_FORM: ProductInput = {
  slug: '',
  name: '',
  brand: '',
  size: '',
  category: 'Passenger',
  terrain: 'All-Season',
  condition: 'New',
  price: 0,
  original_price: null,
  rating: 0,
  reviews: 0,
  in_stock: true,
  warranty_km: 0,
  fuel_efficiency: 'C',
  wet_grip: 'C',
  noise_db: 70,
  features: [],
  description: '',
  tread_depth_mm: 0,
  load_index: 0,
  speed_rating: '',
  tread_remaining: null,
  image_url: null,
  image_urls: [],
};

const CATEGORIES = ['Passenger', 'SUV & 4x4', 'Performance', 'Light Truck'];
const TERRAINS = ['All-Season', 'Summer', 'Winter', 'All-Terrain'];
const CONDITIONS = ['New', 'Used'];
const FUEL_GRIPS = ['A', 'B', 'C', 'D', 'E'];
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE = 5 * 1024 * 1024;

function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function AdminProductEditPage({ productId }: Props) {
  const { navigate } = useRouter();
  const isNew = productId === null;
  const [form, setForm] = useState<ProductInput>(EMPTY_FORM);
  const [featuresText, setFeaturesText] = useState('');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isNew || !productId) return;
    setLoading(true);
    fetchAdminProductById(productId)
      .then((p: ProductRow | null) => {
        if (!p) {
          setError('Product not found.');
          return;
        }
        const dbImageUrls = p.image_urls ?? [];
        const legacyImageUrl = p.image_url;
        const allUrls = legacyImageUrl && !dbImageUrls.includes(legacyImageUrl)
          ? [legacyImageUrl, ...dbImageUrls]
          : dbImageUrls;

        setForm({
          slug: p.slug,
          name: p.name,
          brand: p.brand,
          size: p.size,
          category: p.category,
          terrain: p.terrain,
          condition: p.condition,
          price: Number(p.price) || 0,
          original_price: p.original_price != null ? Number(p.original_price) : null,
          rating: Number(p.rating) || 0,
          reviews: p.reviews ?? 0,
          in_stock: p.in_stock ?? true,
          warranty_km: p.warranty_km ?? 0,
          fuel_efficiency: p.fuel_efficiency ?? 'C',
          wet_grip: p.wet_grip ?? 'C',
          noise_db: p.noise_db ?? 70,
          features: p.features ?? [],
          description: p.description ?? '',
          tread_depth_mm: Number(p.tread_depth_mm) || 0,
          load_index: p.load_index ?? 0,
          speed_rating: p.speed_rating ?? '',
          tread_remaining: p.tread_remaining ?? null,
          image_url: allUrls[0] ?? null,
          image_urls: allUrls,
        });
        setFeaturesText((p.features ?? []).join('\n'));
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : 'Failed to load product';
        setError(msg);
      })
      .finally(() => setLoading(false));
  }, [productId, isNew]);

  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const handleNameChange = (name: string) => {
    set('name', name);
    if (isNew) set('slug', slugify(`${form.brand} ${name}`));
  };

  const handleBrandChange = (brand: string) => {
    set('brand', brand);
    if (isNew) set('slug', slugify(`${brand} ${form.name}`));
  };

  const validateImage = (file: File): string | null => {
    if (file.size > MAX_SIZE) return 'Image is too large. Maximum size is 5 MB.';
    if (!ACCEPTED_TYPES.includes(file.type)) return 'Unsupported file type. Use JPG, PNG, WebP, or GIF.';
    return null;
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    if (!supabase) {
      setError('Database is not configured — cannot upload images.');
      return;
    }

    const slug = form.slug || slugify(`${form.brand} ${form.name}`);
    if (!slug) {
      setError('Please enter a product name and brand before uploading images.');
      return;
    }

    const validationError = files.map(validateImage).find(Boolean);
    if (validationError) {
      setError(validationError);
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const currentUrls = form.image_urls ?? [];
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const index = currentUrls.length + newUrls.length + i;
        const publicUrl = await uploadProductImage(slug, file, index);
        newUrls.push(publicUrl);
      }
      const allUrls = [...currentUrls, ...newUrls];
      set('image_urls', allUrls);
      set('image_url', allUrls[0] ?? null);
      setSuccess(`${newUrls.length} image${newUrls.length > 1 ? 's' : ''} uploaded. Click Save to apply.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to upload image';
      setError(msg);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = async (urlToRemove: string) => {
    await deleteProductImageByUrl(urlToRemove);
    const remaining = (form.image_urls ?? []).filter((u) => u !== urlToRemove);
    set('image_urls', remaining);
    set('image_url', remaining[0] ?? null);
  };

  const handleRemoveAllImages = async () => {
    const slug = form.slug;
    if (slug) {
      await deleteAllProductImages(slug);
    }
    set('image_urls', []);
    set('image_url', null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const features = featuresText.split('\n').map((s) => s.trim()).filter(Boolean);
    const imageUrls = form.image_urls ?? [];
    const payload: ProductInput = { ...form, features, image_urls: imageUrls, image_url: imageUrls[0] ?? null };

    try {
      if (isNew) {
        await createProduct(payload);
        setSuccess('Product created.');
        navigate('/admin/products');
      } else if (productId) {
        await updateProduct(productId, payload);
        setSuccess('Product updated.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save product';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-charcoal-400">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2 text-sm">Loading product...</span>
      </div>
    );
  }

  const inputCls = 'w-full rounded-lg border border-charcoal-200 px-3 py-2.5 text-sm text-charcoal-900 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none';
  const labelCls = 'block text-xs font-semibold text-charcoal-600 mb-1.5';
  const imageUrls = form.image_urls ?? [];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link
          to="/admin/products"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-charcoal-200 bg-white text-charcoal-600 hover:bg-charcoal-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-charcoal-900">
          {isNew ? 'Add Product' : 'Edit Product'}
        </h1>
      </div>

      {error && (
        <div className="rounded-lg bg-brand-50 border border-brand-200 px-4 py-3 text-sm text-brand-700 mb-4 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700 mb-4">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border border-charcoal-200 bg-white p-4 sm:p-6 flex flex-col gap-5">
        {/* Product images */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className={labelCls + ' mb-0'}>Product images</label>
            {imageUrls.length > 0 && (
              <button
                type="button"
                onClick={handleRemoveAllImages}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Remove all
              </button>
            )}
          </div>

          {/* Image grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-3">
            {imageUrls.map((url, idx) => (
              <div key={url} className="relative aspect-square rounded-lg border border-charcoal-200 bg-charcoal-50 overflow-hidden group">
                <img src={url} alt={`Product image ${idx + 1}`} className="h-full w-full object-cover" />
                {idx === 0 && (
                  <span className="absolute bottom-1 left-1 rounded bg-charcoal-900/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    Primary
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveImage(url)}
                  className="absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-charcoal-900/70 text-white hover:bg-brand-600 transition-colors opacity-0 group-hover:opacity-100"
                  aria-label="Remove image"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            {/* Upload tile */}
            {uploading ? (
              <div className="aspect-square rounded-lg border-2 border-dashed border-charcoal-200 bg-charcoal-50 flex flex-col items-center justify-center text-charcoal-400">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="mt-1.5 text-xs">Uploading...</span>
              </div>
            ) : (
              <label className="aspect-square rounded-lg border-2 border-dashed border-charcoal-300 bg-charcoal-50 flex flex-col items-center justify-center cursor-pointer hover:border-brand-400 hover:bg-brand-50 transition-colors text-charcoal-400 hover:text-brand-500">
                <Upload className="h-6 w-6" />
                <span className="mt-1.5 text-xs font-semibold text-center px-2">
                  {imageUrls.length === 0 ? 'Upload images' : 'Add more'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <p className="text-xs text-charcoal-400">
            JPG, PNG, WebP or GIF. Max 5 MB each. The first image is the primary photo shown on the storefront.
            {!form.slug && ' Enter a product name and brand first.'}
          </p>
        </div>

        {/* Basic info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelCls}>Product name</label>
            <input required value={form.name} onChange={(e) => handleNameChange(e.target.value)} className={inputCls} placeholder="Turanza Serenity Plus" />
          </div>
          <div>
            <label className={labelCls}>Brand</label>
            <input required value={form.brand} onChange={(e) => handleBrandChange(e.target.value)} className={inputCls} placeholder="Bridgestone" />
          </div>
          <div>
            <label className={labelCls}>Slug (URL)</label>
            <input required value={form.slug} onChange={(e) => set('slug', e.target.value)} className={inputCls} placeholder="bridgestone-turanza" />
          </div>
          <div>
            <label className={labelCls}>Size</label>
            <input required value={form.size} onChange={(e) => set('size', e.target.value)} className={inputCls} placeholder="225/45 R17 94V" />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputCls}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Terrain</label>
            <select value={form.terrain} onChange={(e) => set('terrain', e.target.value)} className={inputCls}>
              {TERRAINS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Condition</label>
            <select value={form.condition} onChange={(e) => set('condition', e.target.value)} className={inputCls}>
              {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Pricing */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Price (AUD)</label>
            <input type="number" step="0.01" min="0" required value={form.price} onChange={(e) => set('price', parseFloat(e.target.value) || 0)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Original price (optional)</label>
            <input type="number" step="0.01" min="0" value={form.original_price ?? ''} onChange={(e) => set('original_price', e.target.value ? parseFloat(e.target.value) : null)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>In stock?</label>
            <select value={form.in_stock ? 'yes' : 'no'} onChange={(e) => set('in_stock', e.target.value === 'yes')} className={inputCls}>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
        </div>

        {/* Specs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className={labelCls}>Warranty (km)</label>
            <input type="number" min="0" value={form.warranty_km} onChange={(e) => set('warranty_km', parseInt(e.target.value) || 0)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Load index</label>
            <input type="number" min="0" value={form.load_index} onChange={(e) => set('load_index', parseInt(e.target.value) || 0)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Speed rating</label>
            <input value={form.speed_rating} onChange={(e) => set('speed_rating', e.target.value)} className={inputCls} placeholder="V" maxLength={2} />
          </div>
          <div>
            <label className={labelCls}>Noise (dB)</label>
            <input type="number" min="0" value={form.noise_db} onChange={(e) => set('noise_db', parseInt(e.target.value) || 0)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Fuel efficiency</label>
            <select value={form.fuel_efficiency} onChange={(e) => set('fuel_efficiency', e.target.value)} className={inputCls}>
              {FUEL_GRIPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Wet grip</label>
            <select value={form.wet_grip} onChange={(e) => set('wet_grip', e.target.value)} className={inputCls}>
              {FUEL_GRIPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Tread depth (mm)</label>
            <input type="number" step="0.1" min="0" value={form.tread_depth_mm} onChange={(e) => set('tread_depth_mm', parseFloat(e.target.value) || 0)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Tread remaining %</label>
            <input type="number" min="0" max="100" value={form.tread_remaining ?? ''} onChange={(e) => set('tread_remaining', e.target.value ? parseInt(e.target.value) : null)} className={inputCls} placeholder="Used only" />
          </div>
        </div>

        {/* Rating */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Rating (0-5)</label>
            <input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(e) => set('rating', parseFloat(e.target.value) || 0)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Reviews count</label>
            <input type="number" min="0" value={form.reviews} onChange={(e) => set('reviews', parseInt(e.target.value) || 0)} className={inputCls} />
          </div>
        </div>

        {/* Features + description */}
        <div>
          <label className={labelCls}>Features (one per line)</label>
          <textarea rows={4} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className={inputCls + ' resize-y'} placeholder="NanoPro-Tech compound&#10;Quiet ride acoustic design" />
        </div>
        <div>
          <label className={labelCls}>Description</label>
          <textarea rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} className={inputCls + ' resize-y'} placeholder="Product description..." />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : isNew ? 'Create product' : 'Save changes'}
          </button>
          <Link
            to="/admin/products"
            className="rounded-lg border border-charcoal-200 px-5 py-3 text-sm font-semibold text-charcoal-600 hover:bg-charcoal-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
