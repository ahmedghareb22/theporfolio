'use client';

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export interface NavLinkItem {
  href: string;
  label: string;
  isActive: boolean;
}

interface MobileNavDrawerProps {
  open: boolean;
  label: string;
  links: NavLinkItem[];
  onNavigate: () => void;
}

export function MobileNavDrawer({
  open,
  label,
  links,
  onNavigate,
}: MobileNavDrawerProps) {
  if (!open) {
    return null;
  }

  return (
    <nav
      id="mobile-navigation"
      aria-label={label}
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-5 py-6 md:hidden"
    >
      <ul className="flex flex-col gap-3">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={item.isActive ? 'page' : undefined}
              className={cn(
                'flex min-h-11 items-center justify-between rounded-md px-3 text-base font-medium transition-colors',
                item.isActive
                  ? 'bg-[var(--bg-surface-subtle)] text-[var(--accent-text)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]'
              )}
            >
              <span>{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
