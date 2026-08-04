'use client';

import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Banner } from '@/lib/types';

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', imageUrl: '', linkType: 'url', linkValue: '' });

  async function load() {
    setLoading(true);
    try {
      const res = await api.get<Banner[]>('/banners/all');
      setBanners(res || []);
    } catch {
      setBanners([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createBanner() {
    setSaving(true);
    setError(null);
    try {
      await api.post('/banners', form);
      setShowForm(false);
      setForm({ title: '', imageUrl: '', linkType: 'url', linkValue: '' });
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  }

  async function toggle(banner: Banner) {
    await api.patch(`/banners/${banner.id}`, { isActive: !banner.isActive });
    await load();
  }

  async function remove(id: string) {
    await api.delete(`/banners/${id}`);
    await load();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-2xl text-ink">Bannerlar</h1>
          <p className="text-slate-muted font-body text-sm mt-1">
            Bosh sahifadagi aksiya va reklama bannerlarini boshqarish
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Bekor qilish' : '+ Yangi banner'}
        </Button>
      </div>

      {showForm && (
        <Card className="p-5 mb-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-muted font-body mb-1">Sarlavha</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Bahorgi aksiya"
                className="w-full rounded-lg border border-slate-line px-3 py-2 text-sm font-body focus:border-mango"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-muted font-body mb-1">Rasm URL</label>
              <input
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-line px-3 py-2 text-sm font-mono focus:border-mango"
              />
            </div>
          </div>
          {error && <p className="text-danger text-sm font-body mt-3">{error}</p>}
          <Button
            className="mt-4"
            onClick={createBanner}
            disabled={saving || !form.title || !form.imageUrl}
          >
            {saving ? 'Saqlanmoqda...' : 'Yaratish'}
          </Button>
        </Card>
      )}

      {loading ? (
        <p className="text-slate-muted font-body text-sm">Yuklanmoqda...</p>
      ) : banners.length === 0 ? (
        <Card className="p-6">
          <p className="text-slate-muted font-body text-sm">Hozircha bannerlar yo'q.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {banners.map((b) => (
            <Card key={b.id} className="overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.imageUrl} alt={b.title} className="w-full h-32 object-cover bg-slate-100" />
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-display font-semibold text-ink text-sm">{b.title}</p>
                  <Badge tone={b.isActive ? 'success' : 'neutral'}>
                    {b.isActive ? 'Faol' : 'Nofaol'}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" className="flex-1 text-xs" onClick={() => toggle(b)}>
                    {b.isActive ? "O'chirish" : 'Yoqish'}
                  </Button>
                  <Button variant="danger" className="text-xs" onClick={() => remove(b.id)}>
                    O'chirish
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
