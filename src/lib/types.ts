export type UserRole = 'customer' | 'restaurant_owner' | 'courier' | 'admin' | 'super_admin';
export type UserStatus = 'active' | 'blocked' | 'pending_verification' | 'deleted';

export interface AdminUser {
  id: string;
  fullName: string;
  phoneNumber: string;
  role: UserRole;
  status: UserStatus;
  bonusBalance?: number;
  createdAt: string;
}

export type RestaurantStatus = 'active' | 'inactive' | 'pending_approval' | 'suspended';

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  status: RestaurantStatus;
  addressLine: string;
  deliveryFee: number;
  minOrderAmount: number;
  rating: number;
  reviewsCount: number;
  commissionPercent: number;
  isFeatured: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'created'
  | 'accepted_by_restaurant'
  | 'preparing'
  | 'ready_for_pickup'
  | 'courier_assigned'
  | 'picked_up'
  | 'on_the_way'
  | 'delivered'
  | 'cancelled_by_customer'
  | 'cancelled_by_restaurant'
  | 'rejected';

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  totalAmount: number;
  createdAt: string;
  deliveredAt?: string | null;
  restaurant?: { id: string; name: string };
  customer?: { id: string; fullName: string };
  courier?: { id: string } | null;
}

export type CourierStatus = 'online' | 'offline' | 'busy' | 'on_delivery';

export interface Courier {
  id: string;
  userId: string;
  vehicleType: string;
  status: CourierStatus;
  rating: number;
  totalDeliveries: number;
  balance: number;
  isVerified: boolean;
}

export type PromoType = 'percentage' | 'fixed_amount' | 'free_delivery';

export interface PromoCode {
  id: string;
  code: string;
  type: PromoType;
  value: number;
  minOrderAmount: number;
  usageLimit?: number;
  usageCount: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
}

export interface Banner {
  id: string;
  title: string;
  imageUrl: string;
  linkType?: string;
  linkValue?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
