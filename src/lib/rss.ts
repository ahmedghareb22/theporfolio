import { getTranslations } from 'next-intl/server';
import { buildRssXml } from '@/lib/blog-utils';
import { ROUTES } from '@/lib/constants';
import { getPosts, getSiteSettings } from '@/lib/data';
import { getLocalizedUrl, getSiteUrl } from '@/lib/site';
import type { Locale } from '@/types';

const RSS_CACHE_CONTROL = 'public, max-age=3600, s-maxage=3600';

/** Generates a localized, XML-escaped RSS 2.0 response for published posts. */
export async function createRssResponse(locale: Locale): Promise<Response> {
  const [posts, settings, metaT] = await Promise.all([
    getPosts(),
    getSiteSettings(),
    getTranslations({ locale, namespace: 'meta' }),
  ]);

  const siteUrl = getSiteUrl();
  const feedUrl =
    locale === 'ar' ? `${siteUrl}/ar/feed.xml` : `${siteUrl}/feed.xml`;

  const xml = buildRssXml({
    title: `${settings.brandName[locale]} — ${metaT('blogTitle')}`,
    description: metaT('blogDescription'),
    siteUrl: getLocalizedUrl(locale),
    feedUrl,
    language: locale === 'ar' ? 'ar' : 'en',
    items: posts.map((post) => ({
      title: post.title[locale],
      link: getLocalizedUrl(locale, `${ROUTES.BLOG}/${post.slug}`),
      description: post.excerpt[locale],
      pubDate: post.publishedAt,
      categories: post.tags,
    })),
  });

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': RSS_CACHE_CONTROL,
    },
  });
}
