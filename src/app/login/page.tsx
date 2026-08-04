'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { saveSession } from '@/lib/auth';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('+998');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendOtp() {
    setError(null);
    setLoading(true);
    try {
      await api.post('/auth/otp/send', { phoneNumber }, { auth: false });
      setStep('otp');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
    setError(null);
    setLoading(true);
    try {
      const result = await api.post<{ accessToken: string; user: any }>(
        '/auth/otp/verify',
        { phoneNumber, code },
        { auth: false },
      );
      if (!['admin', 'super_admin'].includes(result.user.role)) {
        setError('Bu hisobda admin panelga kirish huquqi yo\'q');
        return;
      }
      saveSession(result.accessToken, result.user);
      router.push('/');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Kod noto\'g\'ri');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <p className="font-display font-bold text-2xl text-white tracking-tight">Uzum Tezkor</p>
          <p className="text-white/50 text-sm font-body mt-1">Super Admin panel</p>
        </div>

        <div className="bg-paper-card rounded-card p-6 shadow-xl">
          {step === 'phone' ? (
            <>
              <label className="block text-sm font-medium text-slate-text font-body mb-1.5">
                Telefon raqam
              </label>
              <input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+998901234567"
                className="w-full rounded-lg border border-slate-line px-3 py-2.5 text-sm font-mono mb-4 focus:border-mango"
              />
              <Button className="w-full" onClick={sendOtp} disabled={loading}>
                {loading ? 'Yuborilmoqda...' : 'Kod yuborish'}
              </Button>
            </>
          ) : (
            <>
              <label className="block text-sm font-medium text-slate-text font-body mb-1.5">
                Tasdiqlash kodi
              </label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="1234"
                className="w-full rounded-lg border border-slate-line px-3 py-2.5 text-sm font-mono mb-4 tracking-[0.3em] focus:border-mango"
                maxLength={6}
              />
              <Button className="w-full" onClick={verifyOtp} disabled={loading}>
                {loading ? 'Tekshirilmoqda...' : 'Kirish'}
              </Button>
              <button
                onClick={() => setStep('phone')}
                className="w-full text-center text-xs text-slate-muted font-body mt-3 underline underline-offset-2"
              >
                Raqamni o'zgartirish
              </button>
            </>
          )}

          {error && <p className="text-danger text-sm font-body mt-3">{error}</p>}
        </div>
      </div>
    </div>
  );
}
