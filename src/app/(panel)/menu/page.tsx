'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { Category, Product } from '@/lib/types';
import { useRestaurant } from '@/lib/restaurant-context';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import clsx from 'clsx';

const emptyForm = {
  id: '' as string | null,
  name: '',
  description: '',
  price: '',
  oldPrice: '',
  calories: '',
  ingredients: '',
  categoryId: '',
};

export default function MenuPage() {
  const { restaurant } = useRestaurant();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!restaurant) return;
    setLoading(true);
    try {
      const [cats, prods] = await Promise.all([
        api.get<Category[]>(`/categories?restaurantId=${restaurant.id}`),
        api.get<Product[]>(`/products/restaurant/${restaurant.id}`),
      ]);
      setCategories(Array.isArray(cats) ? cats : []);
      setProducts(Array.isArray(prods) ? prods : []);
    } catch {
      // eslint-disable-next-line no-empty
    } finally {
      setLoading(false);
    }
  }, [restaurant]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered =
    activeCategory === 'all' ? products : products.filter((p) => p.categoryId === activeCategory);

  function openCreate() {
    setForm(emptyForm);
    setError(null);
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setForm({
      id: p.id,
      name: p.name,
      description: p.description || '',
      price: String(p.price),
      oldPrice: p.oldPrice ? String(p.oldPrice) : '',
      calories: p.calories ? String(p.calories) : '',
      ingredients: p.ingredients || '',
      categoryId: p.categoryId || '',
    });
    setError(null);
    setShowForm(true);
  }

  async function addCategory() {
    if (!newCategoryName.trim() || !restaurant) return;
    try {
      await api.post('/categories', { name: newCategoryName.trim(), restaurantId: restaurant.id });
      setNewCategoryName('');
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Kategoriya qo\'shilmadi');
    }
  }

  async function saveProduct() {
    if (!restaurant) return;
    if (!form.name.trim() || !form.price) {
      setError('Nomi va narxini kiriting');
      return;
    }
    setSaving(true);
    setError(null);
    const payload: Record<string, unknown> = {
      name: form.name.trim(),
      price: Number(form.price),
    };
    if (form.description.trim()) payload.description = form.description.trim();
    if (form.oldPrice) payload.oldPrice = Number(form.oldPrice);
    if (form.calories) payload.calories = Number(form.calories);
    if (form.ingredients.trim()) payload.ingredients = form.ingredients.trim();
    if (form.categoryId) payload.categoryId = form.categoryId;

    try {
      if (form.id) {
        await api.patch(`/products/${form.id}`, payload);
      } else {
        await api.post(`/products/restaurant/${restaurant.id}`, payload);
      }
      setShowForm(false);
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Saqlanmadi');
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(p: Product) {
    setProducts((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, isAvailable: !x.isAvailable } : x)),
    );
    try {
      await api.patch(`/products/${p.id}`, { isAvailable: !p.isAvailable });
    } catch {
      load();
    }
  }

  async function removeProduct(id: string) {
    if (!confirm('Ushbu taomni o\'chirishga ishonchingiz komilmi?')) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
    try {
      await api.delete(`/products/${id}`);
    } catch {
      load();
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-2xl text-char">Menyu</h1>
          <p className="text-clay-muted font-body text-sm mt-1">Taomlar va kategoriyalar</p>
        </div>
        <Button onClick={openCreate}>+ Yangi taom</Button>
      </div>

      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <input
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          placeholder="Yangi kategoriya nomi"
          className="rounded-full border border-clay-line px-3.5 py-1.5 text-sm font-body bg-cream-ticket focus:border-paprika w-48"
          onKeyDown={(e) => e.key === 'Enter' && addCategory()}
        />
        <button
          onClick={addCategory}
          className="text-sm text-paprika font-body underline underline-offset-2"
        >
          Qo'shish
        </button>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setActiveCategory('all')}
          className={clsx(
            'px-3.5 py-1.5 rounded-full text-sm font-body border transition-colors',
            activeCategory === 'all'
              ? 'bg-char text-white border-char'
              : 'bg-cream-ticket text-clay-text border-clay-line hover:border-char/40',
          )}
        >
          Barchasi ({products.length})
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            className={clsx(
              'px-3.5 py-1.5 rounded-full text-sm font-body border transition-colors',
              activeCategory === c.id
                ? 'bg-char text-white border-char'
                : 'bg-cream-ticket text-clay-text border-clay-line hover:border-char/40',
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      {showForm && (
        <Card className="p-5 mb-6">
          <p className="font-display font-semibold text-lg text-char mb-4">
            {form.id ? 'Taomni tahrirlash' : 'Yangi taom'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-clay-text font-body mb-1">Nomi</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-body bg-white focus:border-paprika"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-clay-text font-body mb-1">
                Kategoriya
              </label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-body bg-white focus:border-paprika"
              >
                <option value="">Tanlanmagan</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-clay-text font-body mb-1">
                Narxi (so'm)
              </label>
              <input
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-mono bg-white focus:border-paprika"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-clay-text font-body mb-1">
                Eski narx (chegirma uchun, ixtiyoriy)
              </label>
              <input
                value={form.oldPrice}
                onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-mono bg-white focus:border-paprika"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-clay-text font-body mb-1">
                Kaloriya (ixtiyoriy)
              </label>
              <input
                value={form.calories}
                onChange={(e) => setForm({ ...form, calories: e.target.value })}
                className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-mono bg-white focus:border-paprika"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-clay-text font-body mb-1">
                Tarkibi (ixtiyoriy)
              </label>
              <input
                value={form.ingredients}
                onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-body bg-white focus:border-paprika"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-clay-text font-body mb-1">
                Tavsif (ixtiyoriy)
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-body bg-white focus:border-paprika"
              />
            </div>
          </div>

          {error && <p className="text-danger text-sm font-body mt-3">{error}</p>}

          <div className="flex gap-2 mt-4">
            <Button onClick={saveProduct} disabled={saving}>
              {saving ? 'Saqlanmoqda...' : 'Saqlash'}
            </Button>
            <Button variant="ghost" onClick={() => setShowForm(false)}>
              Bekor qilish
            </Button>
          </div>
        </Card>
      )}

      {loading ? (
        <p className="text-clay-muted font-body text-sm">Yuklanmoqda...</p>
      ) : filtered.length === 0 ? (
        <Card className="p-6">
          <p className="text-clay-muted font-body text-sm">Bu bo'limda taomlar yo'q.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <Card key={p.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="font-display font-semibold text-char">{p.name}</p>
                <Badge tone={p.isAvailable ? 'success' : 'neutral'}>
                  {p.isAvailable ? 'Mavjud' : 'Tugagan'}
                </Badge>
              </div>
              {p.description && (
                <p className="text-xs text-clay-muted font-body mt-1 line-clamp-2">{p.description}</p>
              )}
              <div className="flex items-baseline gap-2 mt-3">
                <span className="font-mono text-sm font-semibold text-char">
                  {Number(p.price).toLocaleString('uz-UZ')} so'm
                </span>
                {p.oldPrice && (
                  <span className="font-mono text-xs text-clay-muted line-through">
                    {Number(p.oldPrice).toLocaleString('uz-UZ')}
                  </span>
                )}
              </div>
              <div className="flex gap-3 mt-3 text-xs font-body">
                <button onClick={() => toggleAvailability(p)} className="text-sage underline underline-offset-2">
                  {p.isAvailable ? 'Tugadi deb belgilash' : 'Mavjud deb belgilash'}
                </button>
                <button onClick={() => openEdit(p)} className="text-clay-muted underline underline-offset-2">
                  Tahrirlash
                </button>
                <button onClick={() => removeProduct(p.id)} className="text-danger underline underline-offset-2">
                  O'chirish
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
