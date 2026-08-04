'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Order } from '@/lib/types';
import { useRestaurant } from '@/lib/restaurant-context';
import { StatCard } from '@/components/ui/StatCard';
import { Ticket } from '@/components/ui/Ticket';
import { Card } from '@/components/ui/Card';

function isToday(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export default function DashboardPage() {
  const { restaurant } = useRestaurant();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!restaurant) return;
    let cancelled = false;
    api
      .get<Order[]>(`/orders/restaurant/${restaurant.id}`)
      .then((data) => {
        if (!cancelled) setOrders(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [restaurant]);

  const todayOrders = orders.filter((o) => isToday(o.createdAt));
  const todayDelivered = todayOrders.filter((o) => o.status === 'delivered');
  const todayRevenue = todayDelivered.reduce((sum, o) => sum + Number(o.totalAmount), 0);
  const pending = orders.filter((o) =>
    ['created', 'accepted_by_restaurant', 'preparing'].includes(o.status),
  );
  const avgCheck = todayDelivered.length ? Math.round(todayRevenue / todayDelivered.length) : 0;
  const newOrders = orders.filter((o) => o.status === 'created').slice(0, 4);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-semibold text-2xl text-char">Boshqaruv paneli</h1>
        <p className="text-clay-muted font-body text-sm mt-1">
          Bugungi holat — {new Date().toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long' })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Bugungi buyurtmalar" value={String(todayOrders.length)} />
        <StatCard
          label="Bugungi tushum"
          value={`${todayRevenue.toLocaleString('uz-UZ')} so'm`}
          hint={todayDelivered.length ? `${todayDelivered.length} ta yetkazilgan` : undefined}
        />
        <StatCard
          label="Jarayondagi"
          value={String(pending.length)}
          hint={pending.length ? 'Diqqat talab qiladi' : 'Barchasi tinch'}
          hintTone={pending.length ? 'warning' : 'success'}
        />
        <StatCard label="O'rtacha chek" value={avgCheck ? `${avgCheck.toLocaleString('uz-UZ')} so'm` : '—'} />
      </div>

      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display font-semibold text-lg text-char">Yangi buyurtmalar</h2>
        <Link href="/orders" className="text-sm text-paprika font-body underline underline-offset-2">
          Buyurtma taxtasini ko'rish →
        </Link>
      </div>

      {loading ? (
        <p className="text-clay-muted font-body text-sm">Yuklanmoqda...</p>
      ) : newOrders.length === 0 ? (
        <Card className="p-6">
          <p className="text-clay-muted font-body text-sm">Hozircha yangi buyurtma yo'q.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {newOrders.map((o) => (
            <Ticket key={o.id} order={o} />
          ))}
        </div>
      )}
    </div>
  );
}
