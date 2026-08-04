'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import clsx from 'clsx';
import { clearSession, getStoredUser } from '@/lib/auth';

const NAV_GROUPS = [
  {
    title: 'Umumiy',
    items: [{ href: '/', label: 'Boshqaruv paneli', icon: '◱' }],
  },
  {
    title: 'Operatsiyalar',
    items: [
      { href: '/orders', label: 'Buyurtmalar', icon: '▤' },
      { href: '/restaurants', label: 'Restoranlar', icon: '⌂' },
      { href: '/couriers', label: 'Kuryerlar', icon: '➤' },
    ],
  },
  {
    title: 'Foydalanuvchilar',
    items: [{ href: '/users', label: 'Foydalanuvchilar', icon: '☺' }],
  },
  {
    title: 'Marketing',
    items: [
      { href: '/promocodes', label: 'Promo kodlar', icon: '%' },
      { href: '/banners', label: 'Bannerlar', icon: '▭' },
    ],
  },
  {
    title: 'Tizim',
    items: [{ href: '/audit-logs', label: 'Audit loglar', icon: '≡' }],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = getStoredUser<{ fullName: string; role: string }>();

  function handleLogout() {
    clearSession();
    router.push('/login');
  }

  return (
    <aside className="w-64 shrink-0 bg-ink text-white flex flex-col h-screen sticky top-0">
      <div className="px-6 py-6 border-b border-white/10">
        <p className="font-display font-bold text-lg tracking-tight">Uzum Tezkor</p>
        <p className="text-xs text-white/50 font-body mt-0.5">Boshqaruv paneli</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="mb-5">
            <p className="px-3 text-[11px] uppercase tracking-wider text-white/35 font-body mb-1.5">
              {group.title}
            </p>
            {group.items.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-body transition-colors',
                    active
                      ? 'bg-mango text-white font-medium'
                      : 'text-white/70 hover:bg-white/5 hover:text-white',
                  )}
                >
                  <span className="w-4 text-center">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-white/10">
        <p className="text-sm font-medium font-body">{user?.fullName || 'Admin'}</p>
        <p className="text-xs text-white/40 font-body mb-3">{user?.role || 'admin'}</p>
        <button
          onClick={handleLogout}
          className="text-xs text-white/60 hover:text-white font-body underline underline-offset-2"
        >
          Chiqish
        </button>
      </div>
    </aside>
  );
}
