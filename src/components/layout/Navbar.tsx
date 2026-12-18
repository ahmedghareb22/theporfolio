'use client';

import { Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export function Navbar() {
  const t = useTranslations();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navLinks = [
    { href: '/', label: t('nav.home'), isActive: pathname === '/' },
    {
      href: '/projects',
      label: t('nav.projects'),
      isActive: pathname === '/projects' || pathname.startsWith('/projects/'),
    },
    {
      href: '/blog',
      label: t('nav.blog'),
      isActive: pathname === '/blog' || pathname.startsWith('/blog/'),
    },
    { href: '/#contact', label: t('nav.contact'), isActive: false },
  ];

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-200',
        scrolled || mobileOpen
          ? 'border-b border-[var(--border-hairline)] bg-[var(--bg-header)] backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <div className="container-shell flex h-[var(--header-height)] items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="shrink-0 whitespace-nowrap font-[family-name:var(--font-active-display)] text-lg font-bold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)]"
        >
          {t('site.brandName')}
        </Link>

        {/* Zone 2: Desktop Navigation Links */}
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
                'relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150',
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

        {/* Zone 3: Language Switcher, Theme Toggle & Mobile Trigger */}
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

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label={t('nav.mainNavLabel')}
          className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-5 py-6 md:hidden"
        >
          <ul className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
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
      )}
    </header>
  );
}
