'use client';

/**
 * PageIntro — Consistent page header with label, heading, and descriptive text.
 */
import { cn } from '@/lib/utils';

interface PageIntroProps {
  label: string;
  heading: string;
  text?: string;
  className?: string;
  children?: React.ReactNode;
}

export default function PageIntro({
  label,
  heading,
  text,
  className,
  children,
}: PageIntroProps) {
  return (
    <header className={cn('mb-8', className)}>
      <div className="mx-auto max-w-[1324px] px-4 sm:px-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 text-xs font-medium uppercase tracking-wider mb-4">
          {label}
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2">
          {heading}
        </h1>
        {text && (
          <p className="text-lg text-white/70 max-w-2xl">
            {text}
          </p>
        )}
        {children && (
          <div className="mt-4">
            {children}
          </div>
        )}
      </div>
    </header>
  );
}