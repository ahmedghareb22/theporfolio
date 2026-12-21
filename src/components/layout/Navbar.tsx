'use client';

import { Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LanguageSwitcher, ThemeToggle } from '@/components/ui';
import { useEscapeKey, useScrolled } from '@/hooks';
import { Link, usePathname } from '@/i18n/navigation';
import { ROUTES, SECTION_IDS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { MobileNavDrawer, type NavLinkItem } from './MobileNavDrawer';

export function Navbar() {
  const t = useTranslations();
  const pathname = usePathname();
  const scrolled = useScrolled();
  const headerRef = useRef<HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const root = document.documentElement;
    const writeHeight = (height: number) => {
      const px = height > 0 ? Math.round(height) : 72;
      root.style.setProperty('--site-header-h', `${px}px`);
    };

    writeHeight(el.getBoundingClientRect().height);

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const nextHeight =
              entries[0]?.borderBoxSize?.[0]?.blockSize ??
              el.getBoundingClientRect().height;
            writeHeight(nextHeight);
          })
        : null;
    observer?.observe(el);

    return () => {
      observer?.disconnect();
      root.style.removeProperty('--site-header-h');
    };
  }, []);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  useEscapeKey(closeMobile, mobileOpen);

  const navLinks: NavLinkItem[] = [
    {
      href: ROUTES.HOME,
      label: t('nav.home'),
      isActive: pathname === ROUTES.HOME,
    },
    {
      href: `${ROUTES.HOME}#${SECTION_IDS.ABOUT}`,
      label: t('nav.about'),
      isActive: false,
    },
    {
      href: ROUTES.PROJECTS,
      label: t('nav.projects'),
      isActive:
        pathname === ROUTES.PROJECTS || pathname.startsWith(`${ROUTES.PROJECTS}/`),
    },
    {
      href: `${ROUTES.HOME}#${SECTION_IDS.EXPERIENCE}`,
      label: t('nav.experience'),
      isActive: false,
    },
    {
      href: ROUTES.BLOG,
      label: t('nav.blog'),
      isActive: pathname === ROUTES.BLOG || pathname.startsWith(`${ROUTES.BLOG}/`),
    },
    {
      href: `${ROUTES.HOME}#${SECTION_IDS.CONTACT}`,
      label: t('nav.contact'),
      isActive: false,
    },
  ];

  return (
    <header
      ref={headerRef}
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-200',
        scrolled || mobileOpen
          ? 'border-b border-[var(--border-hairline)] bg-[var(--bg-header)] backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <div className="container-shell flex h-[var(--header-height)] items-center justify-between gap-8">
        <Link
          href={ROUTES.HOME}
          onClick={closeMobile}
          className="shrink-0 font-[family-name:var(--font-active-display)] text-lg font-bold tracking-tight whitespace-nowrap text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)]"
        >
          {t('site.brandName')}
        </Link>

        <nav
          aria-label={t('nav.mainNavLabel')}
          className="hidden items-center gap-7 md:flex"
        >
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.isActive ? 'page' : undefined}
              className={cn(
                'relative shrink-0 py-1 text-sm font-medium whitespace-nowrap transition-colors duration-150',
                item.isActive
                  ? 'text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              {item.label}
              {item.isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[var(--accent)]"
                />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <LanguageSwitcher />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? t('nav.menuClose') : t('nav.menuOpen')}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <MobileNavDrawer
        open={mobileOpen}
        label={t('nav.mainNavLabel')}
        links={navLinks}
        onNavigate={closeMobile}
      />
    </header>
  );
}
