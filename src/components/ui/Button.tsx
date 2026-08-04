import clsx from 'clsx';
import { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const VARIANT_STYLES: Record<Variant, string> = {
  primary: 'bg-mango text-white hover:bg-mango-dark',
  secondary: 'bg-ink text-white hover:bg-ink-soft',
  ghost: 'bg-transparent text-slate-text border border-slate-line hover:bg-slate-100',
  danger: 'bg-danger text-white hover:opacity-90',
};

export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium font-body transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
        VARIANT_STYLES[variant],
        className,
      )}
      {...props}
    />
  );
}
