'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Order } from '@/lib/types';
import { useRestaurant } from '@/lib/restaurant-context';
import { KANBAN_COLUMNS } from '@/lib/order-status';
import { Ticket } from '@/components/ui/Ticket';

export default function OrdersBoardPage() {
  const { restaurant } = useRestaurant();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!restaurant) return;
    try {
      const data = await api.get<Order[]>(`/orders/restaurant/${restaurant.id}`);
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      // keyingi pollingda qayta urinamiz
    } finally {
      setLoading(false);
    }
  }, [restaurant]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, [load]);

  async function advance(order: Order, nextStatus: string) {
    setBusyId(order.id);
    try {
      await api.patch(`/orders/${order.id}/status`, { status: nextStatus });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function reject(order: Order) {
    setBusyId(order.id);
    try {
      await api.patch(`/orders/${order.id}/status`, {
        status: 'cancelled_by_restaurant',
        reason: 'Restoran tomonidan rad etildi',
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function callCourier(order: Order) {
    setBusyId(order.id);
    try {
      await api.post(`/orders/${order.id}/assign-courier`);
      await load();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-semibold text-2xl text-char">Buyurtmalar taxtasi</h1>
        <p className="text-clay-muted font-body text-sm mt-1">
          Har 15 soniyada avtomatik yangilanadi
        </p>
      </div>

      {loading ? (
        <p className="text-clay-muted font-body text-sm">Yuklanmoqda...</p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLUMNS.map((col) => {
            const colOrders = orders.filter((o) => col.match(o.status));
            return (
              <div key={col.key} className="w-72 shrink-0">
                <div className="flex items-center gap-2 mb-3 px-1">
                  <span className="clip-mark rotate-[-6deg]" />
                  <p className="font-display font-semibold text-sm text-char">{col.title}</p>
                  <span className="ml-auto text-xs font-mono text-clay-muted bg-clay-line/50 rounded-full px-2 py-0.5">
                    {colOrders.length}
                  </span>
                </div>

                <div className="space-y-3 min-h-[80px]">
                  {colOrders.length === 0 && (
                    <p className="text-xs text-clay-muted font-body px-1">Bo'sh</p>
                  )}
                  {colOrders.map((order) => (
                    <Ticket
                      key={order.id}
                      order={order}
                      nextLabel={col.nextLabel}
                      onAdvance={col.nextStatus ? () => advance(order, col.nextStatus!) : undefined}
                      secondaryLabel={
                        col.canReject ? 'Rad etish' : col.key === 'ready' ? 'Kuryer chaqirish' : undefined
                      }
                      secondaryVariant={col.canReject ? 'danger' : 'ghost'}
                      onSecondary={
                        col.canReject
                          ? () => reject(order)
                          : col.key === 'ready'
                            ? () => callCourier(order)
                            : undefined
                      }
                      busy={busyId === order.id}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
