import clsx from 'clsx';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

const TONE_STYLES: Record<Tone, string> = {
  neutral: 'bg-slate-100 text-slate-muted',
  success: 'bg-teal-soft text-teal',
  warning: 'bg-mango-soft text-mango-dark',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-ink-muted/10 text-ink',
};

export function Badge({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium font-body',
        TONE_STYLES[tone],
      )}
    >
      {children}
    </span>
  );
}
