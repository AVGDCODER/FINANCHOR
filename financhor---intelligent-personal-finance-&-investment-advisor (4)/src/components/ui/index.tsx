import React from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'outline' | 'danger' | 'secondary' | 'editorial';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  disabled,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37]/60 cursor-pointer uppercase tracking-wider text-xs';

  const sizes = {
    sm: 'px-3.5 py-2 text-[11px] tracking-[0.1em]',
    md: 'px-5 py-2.5 text-xs tracking-[0.15em]',
    lg: 'px-7 py-3.5 text-xs sm:text-sm tracking-[0.2em]',
  };

  const variants = {
    primary:
      'bg-[#d4af37] text-black font-bold hover:bg-[#e6ca65] shadow-gold hover:shadow-[0_0_25px_rgba(212,175,55,0.35)]',
    editorial:
      'bg-[#d4af37] text-black font-bold hover:bg-[#e6ca65] shadow-gold',
    secondary:
      'bg-[#181818] border border-[#333333] text-white hover:bg-[#222222] hover:border-[#d4af37]/40',
    ghost:
      'text-[#d4d4d8] hover:text-[#d4af37] hover:bg-white/[0.04]',
    outline:
      'border border-[#333333] text-[#f4f4f5] hover:bg-[#141414] hover:border-[#d4af37]/60 hover:text-[#d4af37]',
    danger:
      'bg-[#8b1e1e] text-white hover:bg-[#a82424] border border-red-500/30',
  };

  return (
    <button
      className={cn(base, sizes[size], variants[variant], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      )}
      {children}
    </button>
  );
};

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className, glass = true, ...props }) => {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[#222222] p-6 sm:p-7 transition-all duration-200',
        glass
          ? 'bg-[#0d0d0d] shadow-soft'
          : 'bg-[#121212] shadow-soft',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const Badge: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d4af37]',
        className
      )}
    >
      {children}
    </span>
  );
};
