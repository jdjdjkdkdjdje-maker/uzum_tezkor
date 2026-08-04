'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { StatCard } from '@/components/ui/StatCard';
import { PipelineFlow } from '@/components/ui/PipelineFlow';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Order, Paginated, Restaurant } from '@/lib/types';
import Link from 'next/link';

const PIPELINE_STAGES: { key: Order['status']; label: string }[] = [
  { key: 'created', label: 'Yaratildi' },
  { key: 'accepted_by_restaurant', label: 'Qabul qilindi' },
  { key: 'preparing', label: 'Tayyorlanmoqda' },
  { key: 'ready_for_pickup', label: 'Kuryer kutilmoqda' },
  { key: 'on_the_way', label: "Yo'lda" },
  { key: 'delivered', label: 'Yetkazildi' },
];

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [pendingRestaurants, setPendingRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const ordersRes = await api
          .get<Paginated<Order>>('/orders?limit=200')
          .catch(() => ({ items: [] as Order[], total: 0, page: 1, limit: 200 }));
        setOrders(ordersRes.items || []);
        setTotalOrders(ordersRes.total || 0);

        const pendingRes = await api
          .get<Paginated<Restaurant>>('/restaurants/admin/all?status=pending_approval&limit=100')
          .catch(() => ({ items: [] as Restaurant[], total: 0, page: 1, limit: 100 }));
        setPendingRestaurants(pendingRes.items || []);
      } catch {
        // Backend ulanmagan bo'lishi mumkin — bo'sh holatni ko'rsatamiz
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const stageCounts = PIPELINE_STAGES.map((stage) => ({
    key: stage.key,
    label: stage.label,
    count: orders.filter((o) => o.status === stage.key).length,
  }));

  const isToday = (isoDate?: string | null) => {
    if (!isoDate) return false;
    const d = new Date(isoDate);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  };

  const todayRevenue = orders
    .filter((o) => o.status === 'delivered' && isToday(o.deliveredAt))
    .reduce((sum, o) => sum + Number(o.totalAmount), 0);

  const activeOrders = orders.filter(
    (o) => !['delivered', 'cancelled_by_customer', 'cancelled_by_restaurant', 'rejected'].includes(o.status),
  ).length;

  return (
    <div>
      <div className="mb-7">
        <h1 className="font-display font-semibold text-2xl text-ink">Xush kelibsiz</h1>
        <p className="text-slate-muted font-body text-sm mt-1">
          Platformaning joriy holati va faol buyurtmalar
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Faol buyurtmalar" value={String(activeOrders)} />
        <StatCard
          label="Bugungi tushum"
          value={`${todayRevenue.toLocaleString('uz-UZ')} so'm`}
        />
        <StatCard label="Jami buyurtmalar" value={String(totalOrders)} />
        <StatCard label="Tasdiqlanishi kerak" value={String(pendingRestaurants.length)} />
      </div>

      <div className="mb-6">
        <PipelineFlow stages={stageCounts} />
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-ink text-lg">So'nggi buyurtmalar</h3>
          <Link href="/orders" className="text-sm text-mango-dark font-body hover:underline">
            Barchasini ko'rish →
          </Link>
        </div>

        {loading ? (
          <p className="text-slate-muted font-body text-sm">Yuklanmoqda...</p>
        ) : orders.length === 0 ? (
          <p className="text-slate-muted font-body text-sm">
            Hozircha buyurtmalar yo'q. Backend API ulanganini tekshiring
            (<code className="font-mono text-xs">NEXT_PUBLIC_API_URL</code>).
          </p>
        ) : (
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="text-left text-slate-muted border-b border-slate-line">
                <th className="pb-2 font-medium">Raqam</th>
                <th className="pb-2 font-medium">Restoran</th>
                <th className="pb-2 font-medium">Summa</th>
                <th className="pb-2 font-medium">Holat</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 8).map((order) => (
                <tr key={order.id} className="border-b border-slate-line/60 last:border-0">
                  <td className="py-2.5 font-mono text-xs">{order.orderNumber}</td>
                  <td className="py-2.5">{order.restaurant?.name || '—'}</td>
                  <td className="py-2.5 tabular-nums">
                    {Number(order.totalAmount).toLocaleString('uz-UZ')} so'm
                  </td>
                  <td className="py-2.5">
                    <Badge tone={order.status === 'delivered' ? 'success' : 'info'}>
                      {order.status}
                    </Badge>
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
