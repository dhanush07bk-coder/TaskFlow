import React from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  subtitleTone?: 'default' | 'secondary' | 'error';
  iconName: string;
  iconClassName?: string;
  progressPercent?: number;
}

export function StatsCard({
  title,
  value,
  subtitle,
  subtitleTone = 'default',
  iconName,
  iconClassName = 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
  progressPercent,
}: StatsCardProps) {
  const subtitleColor =
    subtitleTone === 'error'
      ? 'text-error'
      : subtitleTone === 'secondary'
      ? 'text-light-secondary dark:text-dark-secondary'
      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';

  return (
    <article className="h-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-md p-gutter-md lg:p-gutter-lg flex flex-col justify-between gap-gutter-sm">
      <header className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {title}
        </h2>
        <span className={`material-symbols-outlined text-[18px] ${iconClassName}`} aria-hidden="true">
          {iconName}
        </span>
      </header>
      <div className="flex flex-col gap-gutter-xs">
        <p className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
          {value}
        </p>
        {subtitle && <p className={`font-body text-body-sm ${subtitleColor}`}>{subtitle}</p>}
        {typeof progressPercent === 'number' && (
          <div
            className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden mt-1"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-light-secondary dark:bg-dark-secondary transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
            />
          </div>
        )}
      </div>
    </article>
  );
}
