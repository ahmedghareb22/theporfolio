import { ROUTES } from '@/lib/constants';
import { getSiteUrl } from '@/lib/site';
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: ROUTES.HOME,
        disallow: [ROUTES.ADMIN, `/en${ROUTES.ADMIN}`, `/ar${ROUTES.ADMIN}`],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
