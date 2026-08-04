'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/ui/Sidebar';
import { getToken } from '@/lib/auth';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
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
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <p className="text-slate-muted font-body text-sm">Yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <div className="flex bg-paper min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-7 max-w-[1400px]">{children}</main>
    </div>
  );
}
