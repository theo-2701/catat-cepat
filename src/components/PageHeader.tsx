import type { ReactNode } from 'react';

interface PageHeaderProps {
  section: string;
  title: string;
  subtitle: string;
  action?: ReactNode;
}

/**
 * Standardized top page header shared across all 5 OwaWink views
 * so typography, vertical rhythm, and accent hierarchy stay 100% consistent.
 */
export function PageHeader({ section, title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-5 mb-6 border-b border-[var(--border)]">
      <div className="min-w-0">
        <p className="text-xs font-medium text-[var(--brand)] mb-1">
          OwaWink <span aria-hidden="true">·</span> {section}
        </p>
        <h1 className="text-2xl sm:text-[1.75rem] font-bold text-[var(--ink)] leading-tight [text-wrap:balance]">
          {title}
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-1">{subtitle}</p>
      </div>
      {action ? <div className="shrink-0 flex items-center gap-2">{action}</div> : null}
    </div>
  );
}
