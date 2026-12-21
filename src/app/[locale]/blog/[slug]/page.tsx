import { ArrowLeft, ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MarkdownBody, ReadingProgressBar } from '@/components/blog';
import { ProjectVisual } from '@/components/ui/ProjectVisual';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { formatPostDate } from '@/lib/blog-utils';
import { ROUTES } from '@/lib/constants';
import { getAdjacentPosts, getPostBySlug, getPosts } from '@/lib/data';
import { resolveLocale } from '@/lib/locale';
import { serializeJsonLd } from '@/lib/sanitize';
import { buildPageMetadata, getLocalizedUrl } from '@/lib/site';
import { cn } from '@/lib/utils';
import type { Metadata } from 'next';

export async function generateStaticParams() {
  const posts = await getPosts();
  return routing.locales.flatMap((locale) =>
    posts.map((post) => ({
      locale,
      slug: post.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolvedLocale = resolveLocale(locale);
  const post = await getPostBySlug(slug);

  if (!post) {
    return {};
  }

  return buildPageMetadata({
    locale: resolvedLocale,
    path: `${ROUTES.BLOG}/${post.slug}`,
    title: post.title[resolvedLocale],
    description: post.excerpt[resolvedLocale],
    type: 'article',
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const resolvedLocale = resolveLocale(locale);
  setRequestLocale(resolvedLocale);

  const [t, siteT, post, adjacent] = await Promise.all([
    getTranslations({ locale: resolvedLocale, namespace: 'blog' }),
    getTranslations({ locale: resolvedLocale, namespace: 'site' }),
    getPostBySlug(slug),
    getAdjacentPosts(slug),
  ]);

  if (!post) {
    notFound();
  }

  const isRtl = resolvedLocale === 'ar';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const PrevArrow = isRtl ? ArrowRight : ArrowLeft;
  const NextArrow = isRtl ? ArrowLeft : ArrowRight;
  const formattedDate = formatPostDate(post.publishedAt, resolvedLocale);
  const canonicalUrl = getLocalizedUrl(resolvedLocale, `${ROUTES.BLOG}/${post.slug}`);

  const jsonLd = serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title[resolvedLocale],
    description: post.excerpt[resolvedLocale],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    inLanguage: resolvedLocale,
    keywords: post.tags.join(', '),
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    author: {
      '@type': 'Person',
      name: siteT('brandName'),
    },
  });

  return (
    <article className="section-space pt-[calc(var(--header-height)+clamp(2.5rem,5vw,4rem))]">
      <ReadingProgressBar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      <div className="container-shell">
        <Link
          href={ROUTES.BLOG}
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)] focus-visible:rounded-md"
        >
          <BackArrow className="h-4 w-4" aria-hidden="true" />
          <span>{t('backToBlog')}</span>
        </Link>

        <header className="mt-8 max-w-4xl lg:mt-10">
          <ul className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Link
                  href={`${ROUTES.BLOG}?tag=${encodeURIComponent(tag)}`}
                  className="inline-block rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                >
                  {tag}
                </Link>
              </li>
            ))}
          </ul>

          <h1
            className={cn(
              'mt-5 font-[family-name:var(--font-active-display)] font-extrabold text-[var(--text-primary)]',
              isRtl
                ? 'text-[clamp(2rem,5vw,3.75rem)] leading-[1.28] tracking-normal'
                : 'text-[clamp(2.25rem,5.2vw,4rem)] leading-[1.06] tracking-[-0.03em]'
            )}
          >
            {post.title[resolvedLocale]}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--text-muted)] tabular-nums">
            <time dateTime={post.publishedAt}>{formattedDate}</time>
            <span aria-hidden="true">·</span>
            <span>{t('minRead', { minutes: post.readingTimeMinutes })}</span>
          </div>
        </header>

        <div className="mt-10 aspect-[16/9] max-w-4xl overflow-hidden rounded-xl border border-[var(--border-hairline)]">
          <ProjectVisual
            image={post.cover}
            title={post.title[resolvedLocale]}
            locale={resolvedLocale}
            className="h-full w-full rounded-none border-0"
            sizes="(max-width: 1024px) 100vw, 896px"
            priority
          />
        </div>

        <div className="mt-12 border-t border-[var(--border-hairline)] pt-10">
          <MarkdownBody
            content={post.body[resolvedLocale]}
            locale={resolvedLocale}
            copyCodeLabel={t('copyCode')}
            copiedCodeLabel={t('codeCopied')}
          />
        </div>

        {(adjacent.previous || adjacent.next) && (
          <nav
            aria-label={t('adjacentPostsLabel')}
            className="mt-16 grid max-w-4xl gap-4 border-t border-[var(--border-hairline)] pt-10 sm:grid-cols-2"
          >
            {adjacent.previous ? (
              <Link
                href={`${ROUTES.BLOG}/${adjacent.previous.slug}`}
                className="group flex flex-col gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
                  <PrevArrow className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('previousPost')}</span>
                </span>
                <span className="font-[family-name:var(--font-active-display)] text-lg font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)]">
                  {adjacent.previous.title[resolvedLocale]}
                </span>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {adjacent.next && (
              <Link
                href={`${ROUTES.BLOG}/${adjacent.next.slug}`}
                className="group flex flex-col items-end gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-end transition-colors hover:border-[var(--border-strong)]"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
                  <span>{t('nextPost')}</span>
                  <NextArrow className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="font-[family-name:var(--font-active-display)] text-lg font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)]">
                  {adjacent.next.title[resolvedLocale]}
                </span>
              </Link>
            )}
          </nav>
        )}
      </div>
    </article>
  );
}
