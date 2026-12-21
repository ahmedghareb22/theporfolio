import { ImageResponse } from 'next/og';
import { formatPostDate } from '@/lib/blog-utils';
import { getPostBySlug, getSiteSettings } from '@/lib/data';
import { resolveLocale } from '@/lib/locale';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default async function BlogPostOpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const resolvedLocale = resolveLocale(locale);
  const [post, settings] = await Promise.all([
    getPostBySlug(slug),
    getSiteSettings(),
  ]);

  const isRtl = resolvedLocale === 'ar';
  const from = post?.cover.kind === 'placeholder' ? post.cover.from : '#101210';
  const to = post?.cover.kind === 'placeholder' ? post.cover.to : '#272a24';
  const author = settings.brandName[resolvedLocale];
  const label = isRtl ? 'مقالات وملاحظات' : 'Engineering Notes';
  const title = post?.title[resolvedLocale] ?? label;
  const metaLine = post
    ? `${formatPostDate(post.publishedAt, resolvedLocale)} · ${
        isRtl
          ? `${post.readingTimeMinutes} دقائق للقراءة`
          : `${post.readingTimeMinutes} min read`
      }`
    : '';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: `linear-gradient(135deg, ${from}, ${to})`,
          color: '#ffffff',
          direction: isRtl ? 'rtl' : 'ltr',
          textAlign: isRtl ? 'right' : 'left',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 24,
            opacity: 0.9,
          }}
        >
          <span>{author}</span>
          <span>{metaLine}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ fontSize: 26, opacity: 0.85 }}>{label}</div>
          <div
            style={{
              fontSize: isRtl ? 62 : 68,
              fontWeight: 800,
              lineHeight: isRtl ? 1.25 : 1.05,
            }}
          >
            {title}
          </div>
          {post && post.tags.length > 0 && (
            <div style={{ display: 'flex', gap: '12px', fontSize: 22, opacity: 0.85 }}>
              {post.tags.slice(0, 4).map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    ),
    size
  );
}
