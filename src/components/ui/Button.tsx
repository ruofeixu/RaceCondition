import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

const VARIANT_CLASS: Record<Variant, string> = {
  primary:
    'border-accent/60 text-accent hover:bg-accent/10 disabled:border-neutral-700 disabled:text-neutral-600',
  ghost:
    'border-neutral-700 text-ink hover:border-neutral-500 hover:bg-white/5',
  danger: 'border-danger/60 text-danger hover:bg-danger/10',
};

export function Button({
  variant = 'ghost',
  children,
  className = '',
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`rounded border px-4 py-2 font-mono text-sm tracking-wide transition disabled:cursor-not-allowed ${VARIANT_CLASS[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
