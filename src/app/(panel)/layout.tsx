'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/ui/Sidebar';
import { OpenToggle } from '@/components/ui/OpenToggle';
import { RestaurantProvider, useRestaurant } from '@/lib/restaurant-context';
import { getToken } from '@/lib/auth';
import { CreateRestaurantForm } from '@/components/CreateRestaurantForm';

function PanelShell({ children }: { children: React.ReactNode }) {
  const { restaurant, loading, error, setRestaurant, reload } = useRestaurant();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <p className="text-clay-muted font-body text-sm">Yuklanmoqda...</p>
      </div>
    );
  }

  if (error && !restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream px-4">
        <CreateRestaurantForm onCreated={reload} />
      </div>
    );
  }

  if (!restaurant) return null;

  return (
    <div className="flex bg-cream min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <header className="sticky top-0 z-10 bg-cream/95 backdrop-blur border-b border-clay-line px-8 py-4 flex items-center justify-between">
          <div>
            <p className="font-display font-semibold text-lg text-char">{restaurant.name}</p>
            <p className="text-xs text-clay-muted font-body">{restaurant.addressLine}</p>
          </div>
          <OpenToggle restaurant={restaurant} onUpdated={setRestaurant} />
        </header>
        <main className="px-8 py-7 max-w-[1200px]">{children}</main>
      </div>
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
    } else {
      setChecked(true);
    }
  }, [router]);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <p className="text-clay-muted font-body text-sm">Yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <RestaurantProvider>
      <PanelShell>{children}</PanelShell>
    </RestaurantProvider>
  );
}
