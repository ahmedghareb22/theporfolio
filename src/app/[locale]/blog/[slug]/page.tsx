import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { routing, type AppLocale } from '@/i18n/routing';
import { getPostBySlug, getPosts } from '@/lib/data';
import { buildPageMetadata } from '@/lib/site';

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
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {};
  }

  return buildPageMetadata({
    locale: resolvedLocale,
    path: `/blog/${post.slug}`,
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
  const resolvedLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(resolvedLocale);

  const [t, post] = await Promise.all([
    getTranslations('blog'),
    getPostBySlug(slug),
  ]);

  if (!post) {
    notFound();
  }

  const BackArrow = resolvedLocale === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <article className="section-space pt-[calc(var(--header-height)+var(--section-py))]">
      <div className="container-shell">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
        >
          <BackArrow className="h-4 w-4" aria-hidden="true" />
          <span>{t('backToBlog')}</span>
        </Link>

        <p className="mt-8 text-xs text-[var(--text-muted)] tabular-nums">
          {post.category[resolvedLocale]} · {post.publishedAt} ·{' '}
          {t('minRead', { minutes: post.readingTimeMinutes })}
        </p>

        <h1 className="type-h1 mt-3 text-[var(--text-primary)]">
          {post.title[resolvedLocale]}
        </h1>

        <p className="type-body-lg mt-4 max-w-2xl text-[var(--text-secondary)]">
          {post.excerpt[resolvedLocale]}
        </p>

        <div className="mt-10 max-w-2xl border-t border-[var(--border-hairline)] pt-8 text-base leading-relaxed text-[var(--text-secondary)]">
          <p>{post.content[resolvedLocale]}</p>
        </div>
      </div>
    </article>
  );
}
