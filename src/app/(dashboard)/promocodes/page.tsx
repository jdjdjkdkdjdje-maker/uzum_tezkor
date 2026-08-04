'use client';

import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PromoCode, PromoType } from '@/lib/types';

const TYPE_LABELS: Record<PromoType, string> = {
  percentage: 'Foiz (%)',
  fixed_amount: "Qat'iy summa",
  free_delivery: "Bepul yetkazish",
};

export default function PromoCodesPage() {
  const [codes, setCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    code: '',
    type: 'percentage' as PromoType,
    value: 10,
    minOrderAmount: 0,
    perUserLimit: 1,
    validFrom: new Date().toISOString().slice(0, 10),
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  });

  async function load() {
    setLoading(true);
    try {
      const res = await api.get<PromoCode[]>('/promocodes');
      setCodes(res || []);
    } catch {
      setCodes([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createCode() {
    setSaving(true);
    setError(null);
    try {
      await api.post('/promocodes', {
        ...form,
        validFrom: new Date(form.validFrom).toISOString(),
        validUntil: new Date(form.validUntil).toISOString(),
      });
      setShowForm(false);
      setForm({ ...form, code: '' });
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  }

  async function toggle(code: PromoCode) {
    await api.patch(`/promocodes/${code.id}/active`, { isActive: !code.isActive });
    await load();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-2xl text-ink">Promo kodlar</h1>
          <p className="text-slate-muted font-body text-sm mt-1">
            Chegirma va aksiya kodlarini yaratish va boshqarish
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Bekor qilish' : '+ Yangi promo kod'}
        </Button>
      </div>

      {showForm && (
        <Card className="p-5 mb-5">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-muted font-body mb-1">Kod</label>
              <input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="YANGI2026"
                className="w-full rounded-lg border border-slate-line px-3 py-2 text-sm font-mono focus:border-mango"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-muted font-body mb-1">Turi</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as PromoType })}
                className="w-full rounded-lg border border-slate-line px-3 py-2 text-sm font-body focus:border-mango"
              >
                {Object.entries(TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-muted font-body mb-1">
                Qiymat {form.type === 'percentage' ? '(%)' : "(so'm)"}
              </label>
              <input
                type="number"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-line px-3 py-2 text-sm font-body focus:border-mango"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-muted font-body mb-1">
                Minimal buyurtma (so'm)
              </label>
              <input
                type="number"
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-line px-3 py-2 text-sm font-body focus:border-mango"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-muted font-body mb-1">Boshlanish sanasi</label>
              <input
                type="date"
                value={form.validFrom}
                onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
                className="w-full rounded-lg border border-slate-line px-3 py-2 text-sm font-body focus:border-mango"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-muted font-body mb-1">Tugash sanasi</label>
              <input
                type="date"
                value={form.validUntil}
                onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                className="w-full rounded-lg border border-slate-line px-3 py-2 text-sm font-body focus:border-mango"
              />
            </div>
          </div>
          {error && <p className="text-danger text-sm font-body mt-3">{error}</p>}
          <Button className="mt-4" onClick={createCode} disabled={saving || !form.code}>
            {saving ? 'Saqlanmoqda...' : 'Yaratish'}
          </Button>
        </Card>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <p className="text-slate-muted font-body text-sm p-6">Yuklanmoqda...</p>
        ) : codes.length === 0 ? (
          <p className="text-slate-muted font-body text-sm p-6">Hozircha promo kodlar yo'q.</p>
        ) : (
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="text-left text-slate-muted border-b border-slate-line bg-slate-50/50">
                <th className="py-3 px-5 font-medium">Kod</th>
                <th className="py-3 px-5 font-medium">Turi</th>
                <th className="py-3 px-5 font-medium">Qiymat</th>
                <th className="py-3 px-5 font-medium">Ishlatilgan</th>
                <th className="py-3 px-5 font-medium">Amal qilish muddati</th>
                <th className="py-3 px-5 font-medium">Holat</th>
                <th className="py-3 px-5 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {codes.map((c) => (
                <tr key={c.id} className="border-b border-slate-line/60 last:border-0 hover:bg-slate-50/50">
                  <td className="py-3 px-5 font-mono text-xs font-medium">{c.code}</td>
                  <td className="py-3 px-5">{TYPE_LABELS[c.type]}</td>
                  <td className="py-3 px-5 tabular-nums">
                    {c.type === 'percentage' ? `${c.value}%` : `${Number(c.value).toLocaleString('uz-UZ')} so'm`}
                  </td>
                  <td className="py-3 px-5 tabular-nums">
                    {c.usageCount}
                    {c.usageLimit ? ` / ${c.usageLimit}` : ''}
                  </td>
                  <td className="py-3 px-5 text-xs text-slate-muted">
                    {new Date(c.validFrom).toLocaleDateString('uz-UZ')} —{' '}
                    {new Date(c.validUntil).toLocaleDateString('uz-UZ')}
                  </td>
                  <td className="py-3 px-5">
                    <Badge tone={c.isActive ? 'success' : 'neutral'}>
                      {c.isActive ? 'Faol' : 'Nofaol'}
                    </Badge>
                  </td>
                  <td className="py-3 px-5">
                    <Button variant="ghost" className="text-xs px-2.5 py-1" onClick={() => toggle(c)}>
                      {c.isActive ? "O'chirish" : 'Yoqish'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
