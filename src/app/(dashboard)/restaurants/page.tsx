'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Restaurant, RestaurantStatus, Paginated } from '@/lib/types';
import clsx from 'clsx';

const STATUS_LABELS: Record<RestaurantStatus, string> = {
  active: 'Faol',
  inactive: 'Nofaol',
  pending_approval: 'Tasdiqlanishi kerak',
  suspended: 'Bloklangan',
};

const STATUS_TONE: Record<RestaurantStatus, 'success' | 'warning' | 'danger' | 'neutral'> = {
  active: 'success',
  inactive: 'neutral',
  pending_approval: 'warning',
  suspended: 'danger',
};

const TABS: { key: RestaurantStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'Barchasi' },
  { key: 'pending_approval', label: 'Tasdiqlanishi kerak' },
  { key: 'active', label: 'Faol' },
  { key: 'suspended', label: 'Bloklangan' },
];

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [tab, setTab] = useState<RestaurantStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load(status: RestaurantStatus | 'all') {
    setLoading(true);
    try {
      const query = status === 'all' ? '' : `?status=${status}`;
      const res = await api.get<Paginated<Restaurant>>(`/restaurants/admin/all${query}&limit=100`);
      setRestaurants(res.items || []);
    } catch {
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  async function changeStatus(id: string, status: RestaurantStatus) {
    setBusyId(id);
    try {
      await api.patch(`/restaurants/${id}/status`, { status });
      await load(tab);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-semibold text-2xl text-ink">Restoranlar</h1>
        <p className="text-slate-muted font-body text-sm mt-1">
          Yangi restoranlarni tasdiqlash va faoliyatini boshqarish
        </p>
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={clsx(
              'px-3.5 py-1.5 rounded-full text-sm font-body border transition-colors',
              tab === t.key
                ? 'bg-ink text-white border-ink'
                : 'bg-white text-slate-text border-slate-line hover:border-ink/40',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-muted font-body text-sm">Yuklanmoqda...</p>
      ) : restaurants.length === 0 ? (
        <Card className="p-6">
          <p className="text-slate-muted font-body text-sm">Bu bo'limda restoranlar topilmadi.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {restaurants.map((r) => (
            <Card key={r.id} className="p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-display font-semibold text-ink">{r.name}</p>
                  <p className="text-xs text-slate-muted font-body mt-0.5">{r.addressLine}</p>
                </div>
                <Badge tone={STATUS_TONE[r.status]}>{STATUS_LABELS[r.status]}</Badge>
              </div>

              <div className="grid grid-cols-3 gap-3 my-4 text-center">
                <div>
                  <p className="font-display font-semibold text-ink">{r.rating || '—'}</p>
                  <p className="text-[11px] text-slate-muted font-body">Reyting ({r.reviewsCount})</p>
                </div>
                <div>
                  <p className="font-display font-semibold text-ink">{r.commissionPercent}%</p>
                  <p className="text-[11px] text-slate-muted font-body">Komissiya</p>
                </div>
                <div>
                  <p className="font-display font-semibold text-ink">
                    {Number(r.deliveryFee).toLocaleString('uz-UZ')}
                  </p>
                  <p className="text-[11px] text-slate-muted font-body">Yetkazish narxi</p>
                </div>
              </div>

              <div className="flex gap-2">
                {r.status === 'pending_approval' && (
                  <Button
                    variant="primary"
                    className="flex-1"
                    disabled={busyId === r.id}
                    onClick={() => changeStatus(r.id, 'active')}
                  >
                    Tasdiqlash
                  </Button>
                )}
                {r.status === 'active' && (
                  <Button
                    variant="ghost"
                    className="flex-1"
                    disabled={busyId === r.id}
                    onClick={() => changeStatus(r.id, 'suspended')}
                  >
                    Bloklash
                  </Button>
                )}
                {r.status === 'suspended' && (
                  <Button
                    variant="secondary"
                    className="flex-1"
                    disabled={busyId === r.id}
                    onClick={() => changeStatus(r.id, 'active')}
                  >
                    Blokdan chiqarish
                  </Button>
                )}
                {r.status === 'pending_approval' && (
                  <Button
                    variant="danger"
                    disabled={busyId === r.id}
                    onClick={() => changeStatus(r.id, 'suspended')}
                  >
                    Rad etish
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
