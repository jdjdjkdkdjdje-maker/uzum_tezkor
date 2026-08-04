import { Card } from './Card';
import clsx from 'clsx';

export function StatCard({
  label,
  value,
  delta,
  deltaTone = 'success',
}: {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: 'success' | 'danger';
}) {
  return (
    <Card className="p-5">
      <p className="text-sm text-slate-muted font-body">{label}</p>
      <p className="mt-2 text-3xl font-display font-semibold text-ink">{value}</p>
      {delta && (
        <p
          className={clsx(
            'mt-1 text-xs font-medium font-body',
            deltaTone === 'success' ? 'text-teal' : 'text-danger',
          )}
        >
          {delta}
        </p>
      )}
    </Card>
  );
}
