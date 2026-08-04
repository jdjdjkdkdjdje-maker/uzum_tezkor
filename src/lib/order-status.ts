import { OrderStatus } from '@/lib/types';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  created: 'Yaratildi',
  accepted_by_restaurant: 'Qabul qilindi',
  preparing: 'Tayyorlanmoqda',
  ready_for_pickup: 'Kuryer kutilmoqda',
  courier_assigned: 'Kuryer biriktirildi',
  picked_up: 'Olib ketildi',
  on_the_way: "Yo'lda",
  delivered: 'Yetkazildi',
  cancelled_by_customer: 'Mijoz bekor qildi',
  cancelled_by_restaurant: 'Restoran bekor qildi',
  rejected: 'Rad etildi',
};

export function orderStatusTone(status: OrderStatus): 'neutral' | 'success' | 'warning' | 'danger' | 'info' {
  if (status === 'delivered') return 'success';
  if (['cancelled_by_customer', 'cancelled_by_restaurant', 'rejected'].includes(status)) return 'danger';
  if (['created', 'accepted_by_restaurant'].includes(status)) return 'warning';
  return 'info';
}
