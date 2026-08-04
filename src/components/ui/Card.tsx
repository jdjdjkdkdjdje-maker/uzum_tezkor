import clsx from 'clsx';

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        'rounded-card bg-paper-card border border-slate-line/70 shadow-sm',
        className,
      )}
    >
      {children}
    </div>
  );
}
