'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Courier, Paginated } from '@/lib/types';

const STATUS_TONE: Record<string, 'success' | 'neutral' | 'warning' | 'info'> = {
  online: 'success',
  offline: 'neutral',
  busy: 'warning',
  on_delivery: 'info',
};

const STATUS_LABELS: Record<string, string> = {
  online: 'Onlayn',
  offline: 'Oflayn',
  busy: 'Band',
  on_delivery: 'Yetkazmoqda',
};

interface CourierRow extends Courier {
  user?: { fullName: string; phoneNumber: string };
}

export default function CouriersPage() {
  const [couriers, setCouriers] = useState<CourierRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get<Paginated<CourierRow>>('/couriers/admin/all?limit=100');
      setCouriers(res.items || []);
    } catch {
      setCouriers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleVerify(id: string, isVerified: boolean) {
    setBusyId(id);
    try {
      await api.patch(`/couriers/${id}/verify`, { isVerified: !isVerified });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-semibold text-2xl text-ink">Kuryerlar</h1>
        <p className="text-slate-muted font-body text-sm mt-1">
          Kuryerlar ro'yxati, hujjatlarini tasdiqlash va faoliyat holati
        </p>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <p className="text-slate-muted font-body text-sm p-6">Yuklanmoqda...</p>
        ) : couriers.length === 0 ? (
          <p className="text-slate-muted font-body text-sm p-6">Hozircha kuryerlar yo'q.</p>
        ) : (
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="text-left text-slate-muted border-b border-slate-line bg-slate-50/50">
                <th className="py-3 px-5 font-medium">Ism</th>
                <th className="py-3 px-5 font-medium">Telefon</th>
                <th className="py-3 px-5 font-medium">Transport</th>
                <th className="py-3 px-5 font-medium">Holat</th>
                <th className="py-3 px-5 font-medium">Yetkazmalar</th>
                <th className="py-3 px-5 font-medium">Balans</th>
                <th className="py-3 px-5 font-medium">Tasdiqlangan</th>
                <th className="py-3 px-5 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {couriers.map((c) => (
                <tr key={c.id} className="border-b border-slate-line/60 last:border-0 hover:bg-slate-50/50">
                  <td className="py-3 px-5">{c.user?.fullName || '—'}</td>
                  <td className="py-3 px-5 font-mono text-xs">{c.user?.phoneNumber || '—'}</td>
                  <td className="py-3 px-5 capitalize">{c.vehicleType}</td>
                  <td className="py-3 px-5">
                    <Badge tone={STATUS_TONE[c.status] || 'neutral'}>
                      {STATUS_LABELS[c.status] || c.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-5 tabular-nums">{c.totalDeliveries}</td>
                  <td className="py-3 px-5 tabular-nums">
                    {Number(c.balance).toLocaleString('uz-UZ')} so'm
                  </td>
                  <td className="py-3 px-5">
                    <Badge tone={c.isVerified ? 'success' : 'warning'}>
                      {c.isVerified ? 'Ha' : "Yo'q"}
                    </Badge>
                  </td>
                  <td className="py-3 px-5">
                    <Button
                      variant="ghost"
                      className="text-xs px-2.5 py-1"
                      disabled={busyId === c.id}
                      onClick={() => toggleVerify(c.id, c.isVerified)}
                    >
                      {c.isVerified ? 'Bekor qilish' : 'Tasdiqlash'}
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
