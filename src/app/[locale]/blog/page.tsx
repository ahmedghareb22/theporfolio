import { Rss } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BlogPostsListing } from '@/components/blog';
import { Link } from '@/i18n/navigation';
import { resolveSafeTagParam } from '@/lib/blog-utils';
import { ROUTES } from '@/lib/constants';
import { getAllTags, getPosts } from '@/lib/data';
import { resolveLocale } from '@/lib/locale';
import { buildPageMetadata } from '@/lib/site';
import { cn } from '@/lib/utils';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = resolveLocale(locale);
  const t = await getTranslations({ locale: resolvedLocale, namespace: 'meta' });

  return buildPageMetadata({
    locale: resolvedLocale,
    path: ROUTES.BLOG,
    title: t('blogTitle'),
    description: t('blogDescription'),
  });
}

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tag?: string | string[] }>;
}) {
  const [{ locale }, resolvedSearch] = await Promise.all([params, searchParams]);
  const resolvedLocale = resolveLocale(locale);
  setRequestLocale(resolvedLocale);

  const [t, allPosts, allTags] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: 'blog' }),
    getPosts(),
    getAllTags(),
  ]);

  const activeTag = resolveSafeTagParam(resolvedSearch.tag, allTags);
  const filteredPosts = activeTag
    ? allPosts.filter((post) => post.tags.includes(activeTag))
    : allPosts;

  const rssHref = resolvedLocale === 'ar' ? '/ar/feed.xml' : '/feed.xml';
  const rawMinRead = t.raw('minRead');
  const minReadTemplate =
    typeof rawMinRead === 'string' ? rawMinRead : '{minutes} min read';
  const rawShowing = t.raw('showingCount');
  const showingTemplate =
    typeof rawShowing === 'string' ? rawShowing : '{shown} / {total}';

  return (
    <section className="section-space pt-[calc(var(--header-height)+clamp(2.5rem,5vw,4.5rem))]">
      <div className="container-shell">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[var(--accent-text)] uppercase">
              {t('eyebrow')}
            </p>
            <h1 className="type-h1 mt-3 text-[var(--text-primary)]">{t('heading')}</h1>
            <p className="type-body-lg mt-4 max-w-2xl text-[var(--text-secondary)]">
              {t('subheading')}
            </p>
          </div>

          <a
            href={rssHref}
            className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] md:self-auto"
          >
            <Rss className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('rssTitle')}</span>
          </a>
        </div>

        <nav
          aria-label={t('filterByTag')}
          className="mt-10 flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-6"
        >
          <Link
            href={ROUTES.BLOG}
            aria-current={activeTag === null ? 'true' : undefined}
            className={cn(
              'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]',
              activeTag === null
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            )}
          >
            {t('allTags')}
          </Link>

          {allTags.map((tag) => {
            const isActive = activeTag === tag;
            return (
              <Link
                key={tag}
                href={`${ROUTES.BLOG}?tag=${encodeURIComponent(tag)}`}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]',
                  isActive
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                )}
              >
                {tag}
              </Link>
            );
          })}
        </nav>

        <div className="mt-8">
          {filteredPosts.length > 0 ? (
            <BlogPostsListing
              posts={filteredPosts}
              locale={resolvedLocale}
              minReadTemplate={minReadTemplate}
              readLabel={t('readPost')}
              loadMoreLabel={t('loadMore')}
              showingTemplate={showingTemplate}
            />
          ) : (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center">
              <p className="text-sm text-[var(--text-secondary)]">{t('noPostsForTag')}</p>
              <Link
                href={ROUTES.BLOG}
                className="mt-4 inline-flex rounded-full border border-[var(--border-strong)] px-5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                {t('clearFilter')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
