'use client';

import { useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { useRestaurant } from '@/lib/restaurant-context';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { WorkingHour } from '@/lib/types';

const DAY_NAMES = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];

function defaultHours(existing?: WorkingHour[]): WorkingHour[] {
  return Array.from({ length: 7 }, (_, day) => {
    const found = existing?.find((h) => h.dayOfWeek === day);
    return (
      found || {
        dayOfWeek: day,
        opensAt: '09:00',
        closesAt: '23:00',
        isClosed: false,
      }
    );
  });
}

export default function ProfilePage() {
  const { restaurant, setRestaurant } = useRestaurant();
  const [name, setName] = useState(restaurant?.name || '');
  const [description, setDescription] = useState(restaurant?.description || '');
  const [addressLine, setAddressLine] = useState(restaurant?.addressLine || '');
  const [deliveryFee, setDeliveryFee] = useState(String(restaurant?.deliveryFee ?? 0));
  const [minOrderAmount, setMinOrderAmount] = useState(String(restaurant?.minOrderAmount ?? 0));
  const [avgPreparationMin, setAvgPreparationMin] = useState(
    String(restaurant?.avgPreparationMin ?? 20),
  );
  const [hours, setHours] = useState<WorkingHour[]>(defaultHours(restaurant?.workingHours));
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingHours, setSavingHours] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [hoursMsg, setHoursMsg] = useState<string | null>(null);

  if (!restaurant) return null;

  async function saveProfile() {
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const updated = await api.patch(`/restaurants/${restaurant!.id}`, {
        name,
        description: description || undefined,
        addressLine,
        deliveryFee: Number(deliveryFee),
        minOrderAmount: Number(minOrderAmount),
        avgPreparationMin: Number(avgPreparationMin),
      });
      setRestaurant(updated as any);
      setProfileMsg('Saqlandi');
    } catch (e) {
      setProfileMsg(e instanceof ApiError ? e.message : 'Saqlanmadi');
    } finally {
      setSavingProfile(false);
    }
  }

  function updateHour(day: number, patch: Partial<WorkingHour>) {
    setHours((prev) => prev.map((h) => (h.dayOfWeek === day ? { ...h, ...patch } : h)));
  }

  async function saveHours() {
    setSavingHours(true);
    setHoursMsg(null);
    try {
      await api.put(`/restaurants/${restaurant!.id}/working-hours`, { hours });
      setHoursMsg('Ish vaqti saqlandi');
    } catch (e) {
      setHoursMsg(e instanceof ApiError ? e.message : 'Saqlanmadi');
    } finally {
      setSavingHours(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-semibold text-2xl text-char">Profil va ish vaqti</h1>
        <p className="text-clay-muted font-body text-sm mt-1">
          Restoran ma'lumotlari mijozlarga shu tarzda ko'rinadi
        </p>
      </div>

      <Card className="p-5 mb-6">
        <p className="font-display font-semibold text-lg text-char mb-4">Asosiy ma'lumotlar</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-clay-text font-body mb-1">Nomi</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-body bg-white focus:border-paprika"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-clay-text font-body mb-1">Manzil</label>
            <input
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-body bg-white focus:border-paprika"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-clay-text font-body mb-1">
              Yetkazib berish narxi
            </label>
            <input
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
              className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-mono bg-white focus:border-paprika"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-clay-text font-body mb-1">
              Minimal buyurtma
            </label>
            <input
              value={minOrderAmount}
              onChange={(e) => setMinOrderAmount(e.target.value)}
              className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-mono bg-white focus:border-paprika"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-clay-text font-body mb-1">
              O'rtacha tayyorlash vaqti (daqiqa)
            </label>
            <input
              value={avgPreparationMin}
              onChange={(e) => setAvgPreparationMin(e.target.value)}
              className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-mono bg-white focus:border-paprika"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-clay-text font-body mb-1">Tavsif</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-clay-line px-3 py-2 text-sm font-body bg-white focus:border-paprika"
            />
          </div>
        </div>
        <div className="flex items-center gap-3 mt-4">
          <Button onClick={saveProfile} disabled={savingProfile}>
            {savingProfile ? 'Saqlanmoqda...' : 'Saqlash'}
          </Button>
          {profileMsg && <span className="text-sm font-body text-clay-muted">{profileMsg}</span>}
        </div>
      </Card>

      <Card className="p-5">
        <p className="font-display font-semibold text-lg text-char mb-4">Ish vaqti</p>
        <div className="space-y-2">
          {hours.map((h) => (
            <div key={h.dayOfWeek} className="flex items-center gap-3 flex-wrap">
              <span className="w-28 text-sm font-body text-clay-text shrink-0">
                {DAY_NAMES[h.dayOfWeek]}
              </span>
              <label className="flex items-center gap-1.5 text-xs font-body text-clay-muted">
                <input
                  type="checkbox"
                  checked={h.isClosed}
                  onChange={(e) => updateHour(h.dayOfWeek, { isClosed: e.target.checked })}
                />
                Yopiq
              </label>
              <input
                type="time"
                value={h.opensAt}
                disabled={h.isClosed}
                onChange={(e) => updateHour(h.dayOfWeek, { opensAt: e.target.value })}
                className="rounded-lg border border-clay-line px-2 py-1.5 text-sm font-mono bg-white disabled:opacity-40 focus:border-paprika"
              />
              <span className="text-clay-muted text-sm">—</span>
              <input
                type="time"
                value={h.closesAt}
                disabled={h.isClosed}
                onChange={(e) => updateHour(h.dayOfWeek, { closesAt: e.target.value })}
                className="rounded-lg border border-clay-line px-2 py-1.5 text-sm font-mono bg-white disabled:opacity-40 focus:border-paprika"
              />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 mt-4">
          <Button onClick={saveHours} disabled={savingHours}>
            {savingHours ? 'Saqlanmoqda...' : 'Ish vaqtini saqlash'}
          </Button>
          {hoursMsg && <span className="text-sm font-body text-clay-muted">{hoursMsg}</span>}
        </div>
      </Card>
    </div>
  );
}
