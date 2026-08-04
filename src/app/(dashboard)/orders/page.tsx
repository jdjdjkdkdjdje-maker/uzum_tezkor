'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Order, OrderStatus, Paginated } from '@/lib/types';
import { ORDER_STATUS_LABELS, orderStatusTone } from '@/lib/order-status';
import clsx from 'clsx';

const FILTERS: { key: OrderStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'Barchasi' },
  { key: 'created', label: 'Yangi' },
  { key: 'preparing', label: 'Tayyorlanmoqda' },
  { key: 'on_the_way', label: "Yo'lda" },
  { key: 'delivered', label: 'Yetkazildi' },
  { key: 'cancelled_by_customer', label: 'Bekor qilingan' },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get<Paginated<Order>>('/orders?limit=200');
        if (!cancelled) setOrders(res.items || []);
      } catch {
        if (!cancelled) setOrders([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-semibold text-2xl text-ink">Buyurtmalar</h1>
        <p className="text-slate-muted font-body text-sm mt-1">
          Platformadagi barcha buyurtmalarni kuzatish va boshqarish
        </p>
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={clsx(
              'px-3.5 py-1.5 rounded-full text-sm font-body border transition-colors',
              filter === f.key
                ? 'bg-ink text-white border-ink'
                : 'bg-white text-slate-text border-slate-line hover:border-ink/40',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <p className="text-slate-muted font-body text-sm p-6">Yuklanmoqda...</p>
        ) : filtered.length === 0 ? (
          <p className="text-slate-muted font-body text-sm p-6">
            Bu filtr bo'yicha buyurtmalar topilmadi.
          </p>
        ) : (
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="text-left text-slate-muted border-b border-slate-line bg-slate-50/50">
                <th className="py-3 px-5 font-medium">Raqam</th>
                <th className="py-3 px-5 font-medium">Restoran</th>
                <th className="py-3 px-5 font-medium">Mijoz</th>
                <th className="py-3 px-5 font-medium">Summa</th>
                <th className="py-3 px-5 font-medium">Holat</th>
                <th className="py-3 px-5 font-medium">Sana</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id} className="border-b border-slate-line/60 last:border-0 hover:bg-slate-50/50">
                  <td className="py-3 px-5 font-mono text-xs">{order.orderNumber}</td>
                  <td className="py-3 px-5">{order.restaurant?.name || '—'}</td>
                  <td className="py-3 px-5">{order.customer?.fullName || '—'}</td>
                  <td className="py-3 px-5 tabular-nums">
                    {Number(order.totalAmount).toLocaleString('uz-UZ')} so'm
                  </td>
                  <td className="py-3 px-5">
                    <Badge tone={orderStatusTone(order.status)}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </Badge>
                  </td>
                  <td className="py-3 px-5 text-slate-muted text-xs">
                    {new Date(order.createdAt).toLocaleString('uz-UZ')}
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
