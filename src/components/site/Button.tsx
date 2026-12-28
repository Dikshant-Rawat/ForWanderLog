'use client';

/**
 * Button — Consistent button styles across the app.
 * Uses Tailwind CSS classes for variants and sizes.
 */

import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-ink disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap';

    const variants = {
      primary: 'bg-coral text-white hover:bg-[#e84d2e] active:bg-[#d04028] focus:ring-coral/50',
      secondary: 'bg-white/8 text-white border border-white/10 hover:bg-white/12 hover:border-white/20 active:bg-white/15 focus:ring-white/20',
      ghost: 'text-white/70 hover:text-white hover:bg-white/5 active:bg-white/10 focus:ring-white/10',
      danger: 'bg-red-500/80 text-white hover:bg-red-500 active:bg-red-600 focus:ring-red-500/50',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm gap-1.5',
      md: 'px-4 py-2 text-sm gap-2',
      lg: 'px-6 py-3 text-base gap-2.5',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

// Export variants as a namespace object for `button.primary`, `button.secondary`, etc.
export const button = {
  primary: 'inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-xl bg-coral text-white hover:bg-[#e84d2e] active:bg-[#d04028] transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-coral/50 focus:ring-offset-2 focus:ring-offset-ink whitespace-nowrap',
  secondary: 'inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-xl bg-white/8 text-white border border-white/10 hover:bg-white/12 hover:border-white/20 active:bg-white/15 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-white/20 focus:ring-offset-2 focus:ring-offset-ink whitespace-nowrap',
  ghost: 'inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-xl text-white/70 hover:text-white hover:bg-white/5 active:bg-white/10 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-white/10 focus:ring-offset-2 focus:ring-offset-ink whitespace-nowrap',
  danger: 'inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-xl bg-red-500/80 text-white hover:bg-red-500 active:bg-red-600 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:ring-offset-2 focus:ring-offset-ink whitespace-nowrap',
} as const;

// Utility classes for text styles