import { routing } from '@/i18n/routing';
import { ROUTES } from '@/lib/constants';
import { getPosts, getProjects } from '@/lib/data';
import { getLocalizedUrl } from '@/lib/site';
import type { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const now = new Date();

  const staticPaths = ['', ROUTES.PROJECTS, ROUTES.BLOG];

  const staticEntries: MetadataRoute.Sitemap = staticPaths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: getLocalizedUrl(locale, path),
      lastModified: now,
      changeFrequency: path === '' ? 'weekly' : 'monthly',
      priority: path === '' ? 1.0 : 0.8,
    }))
  );

  const projectEntries: MetadataRoute.Sitemap = projects.flatMap((project) =>
    routing.locales.map((locale) => ({
      url: getLocalizedUrl(locale, `${ROUTES.PROJECTS}/${project.slug}`),
      lastModified: project.updatedAt ? new Date(project.updatedAt) : now,
      changeFrequency: 'monthly',
      priority: 0.7,
    }))
  );

  const postEntries: MetadataRoute.Sitemap = posts.flatMap((post) =>
    routing.locales.map((locale) => ({
      url: getLocalizedUrl(locale, `${ROUTES.BLOG}/${post.slug}`),
      lastModified: new Date(post.updatedAt ?? post.publishedAt),
      changeFrequency: 'monthly',
      priority: 0.7,
    }))
  );

  return [...staticEntries, ...projectEntries, ...postEntries];
}
