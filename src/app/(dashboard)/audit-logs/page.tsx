'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface AuditLog {
  id: string;
  actorId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  createdAt: string;
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get<{ items: AuditLog[] }>('/audit-logs?limit=100');
        setLogs(res.items || []);
      } catch {
        setLogs([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-semibold text-2xl text-ink">Audit loglar</h1>
        <p className="text-slate-muted font-body text-sm mt-1">
          Tizimdagi barcha muhim o'zgarishlar tarixi (kim, nima, qachon)
        </p>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <p className="text-slate-muted font-body text-sm p-6">Yuklanmoqda...</p>
        ) : logs.length === 0 ? (
          <p className="text-slate-muted font-body text-sm p-6">
            Hozircha loglar yo'q. Loglar admin harakatlari (bloklash, tasdiqlash va h.k.) sodir
            bo'lganda avtomatik yoziladi.
          </p>
        ) : (
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="text-left text-slate-muted border-b border-slate-line bg-slate-50/50">
                <th className="py-3 px-5 font-medium">Amal</th>
                <th className="py-3 px-5 font-medium">Obyekt turi</th>
                <th className="py-3 px-5 font-medium">Obyekt ID</th>
                <th className="py-3 px-5 font-medium">Bajaruvchi</th>
                <th className="py-3 px-5 font-medium">Sana</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-slate-line/60 last:border-0 hover:bg-slate-50/50">
                  <td className="py-3 px-5">
                    <Badge tone="info">{log.action}</Badge>
                  </td>
                  <td className="py-3 px-5">{log.entityType}</td>
                  <td className="py-3 px-5 font-mono text-xs">{log.entityId?.slice(0, 8) || '—'}</td>
                  <td className="py-3 px-5 font-mono text-xs">{log.actorId?.slice(0, 8) || '—'}</td>
                  <td className="py-3 px-5 text-xs text-slate-muted">
                    {new Date(log.createdAt).toLocaleString('uz-UZ')}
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
