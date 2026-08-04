'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { getStoredUser } from '@/lib/auth';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AdminUser, Paginated, UserRole } from '@/lib/types';

const ROLE_LABELS: Record<UserRole, string> = {
  customer: 'Mijoz',
  restaurant_owner: 'Restoran egasi',
  courier: 'Kuryer',
  admin: 'Admin',
  super_admin: 'Super Admin',
};

const ASSIGNABLE_ROLES: UserRole[] = ['customer', 'restaurant_owner', 'courier', 'admin', 'super_admin'];

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get<Paginated<AdminUser>>('/users?limit=200');
      setUsers(res.items || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setIsSuperAdmin(getStoredUser<AdminUser>()?.role === 'super_admin');
    load();
  }, []);

  async function toggleBlock(user: AdminUser) {
    setBusyId(user.id);
    try {
      const nextStatus = user.status === 'blocked' ? 'active' : 'blocked';
      await api.patch(`/users/${user.id}/status`, { status: nextStatus });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  // Faqat SUPER_ADMIN rol tayinlay oladi — backend ham shu cheklovni qo'yadi.
  async function changeRole(user: AdminUser, role: UserRole) {
    if (role === user.role) return;
    setBusyId(user.id);
    try {
      await api.patch(`/users/${user.id}/role`, { role });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  const filtered = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.phoneNumber?.includes(search),
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-2xl text-ink">Foydalanuvchilar</h1>
          <p className="text-slate-muted font-body text-sm mt-1">
            Barcha ro'yxatdan o'tgan foydalanuvchilarni boshqarish
          </p>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ism yoki telefon bo'yicha qidirish"
          className="rounded-lg border border-slate-line px-3 py-2 text-sm font-body w-72 focus:border-mango"
        />
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <p className="text-slate-muted font-body text-sm p-6">Yuklanmoqda...</p>
        ) : filtered.length === 0 ? (
          <p className="text-slate-muted font-body text-sm p-6">Foydalanuvchi topilmadi.</p>
        ) : (
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="text-left text-slate-muted border-b border-slate-line bg-slate-50/50">
                <th className="py-3 px-5 font-medium">Ism</th>
                <th className="py-3 px-5 font-medium">Telefon</th>
                <th className="py-3 px-5 font-medium">Rol</th>
                <th className="py-3 px-5 font-medium">Bonus</th>
                <th className="py-3 px-5 font-medium">Holat</th>
                <th className="py-3 px-5 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-slate-line/60 last:border-0 hover:bg-slate-50/50">
                  <td className="py-3 px-5">{u.fullName}</td>
                  <td className="py-3 px-5 font-mono text-xs">{u.phoneNumber || '—'}</td>
                  <td className="py-3 px-5">
                    {isSuperAdmin ? (
                      <select
                        value={u.role}
                        disabled={busyId === u.id}
                        onChange={(e) => changeRole(u, e.target.value as UserRole)}
                        className="rounded-md border border-slate-line px-2 py-1 text-xs font-body bg-white focus:border-mango disabled:opacity-50"
                      >
                        {ASSIGNABLE_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABELS[r]}
                          </option>
                        ))}
                      </select>
                    ) : (
                      ROLE_LABELS[u.role]
                    )}
                  </td>
                  <td className="py-3 px-5 tabular-nums">
                    {Number(u.bonusBalance || 0).toLocaleString('uz-UZ')}
                  </td>
                  <td className="py-3 px-5">
                    <Badge tone={u.status === 'blocked' ? 'danger' : 'success'}>
                      {u.status === 'blocked' ? 'Bloklangan' : 'Faol'}
                    </Badge>
                  </td>
                  <td className="py-3 px-5">
                    <Button
                      variant={u.status === 'blocked' ? 'secondary' : 'ghost'}
                      className="text-xs px-2.5 py-1"
                      disabled={busyId === u.id}
                      onClick={() => toggleBlock(u)}
                    >
                      {u.status === 'blocked' ? 'Blokdan chiqarish' : 'Bloklash'}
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
