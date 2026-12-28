import { mockAboutContent } from '@/data/about';
import { mockExperiences } from '@/data/experience';
import { mockPosts } from '@/data/posts';
import { mockProjects } from '@/data/projects';
import { mockServices } from '@/data/services';
import { mockSiteSettings } from '@/data/settings';
import { mockSkills } from '@/data/skills';
import { mockTestimonials } from '@/data/testimonials';
import { calculateReadingTimeMinutes } from '@/lib/blog-utils';
import {
  computeTotalExperienceMonths,
  countDistinctTechnologies,
  sortExperiences,
} from '@/lib/experience-utils';
import { SKILL_LOGOS, type SkillLogoItem } from '@/lib/particles/skills.config';
import { validateAboutContent } from '@/lib/schemas/about';
import { validateExperiences } from '@/lib/schemas/experience';
import { validatePosts } from '@/lib/schemas/post';
import { validateProjects } from '@/lib/schemas/project';
import { validateServices } from '@/lib/schemas/service';
import { validateSiteSettings } from '@/lib/schemas/settings';
import { validateTestimonials } from '@/lib/schemas/testimonial';
import type {
  AboutData,
  AdjacentPosts,
  Experience,
  Post,
  Project,
  Service,
  SiteSettings,
  Skill,
  SkillCategory,
  Testimonial,
} from '@/types';

/**
 * Data Access Layer (Phase 0: Mock Data -> Phase 1+: Supabase / GitHub import).
 * Components call only these async functions so swapping to Supabase requires zero UI edits.
 */

export async function getProjects(): Promise<Project[]> {
  const validated = validateProjects(mockProjects);
  return [...validated].sort((a, b) => a.order - b.order || b.year - a.year);
}

export async function getFeaturedProjects(maxCount = 4): Promise<Project[]> {
  const projects = await getProjects();
  return projects.filter((project) => project.featured).slice(0, maxCount);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const projects = await getProjects();
  const project = projects.find((item) => item.slug === slug);
  return project ?? null;
}

export async function getSkills(): Promise<Skill[]> {
  return [...mockSkills].sort((a, b) => a.order - b.order);
}

/** Hero particle skill logos (Phase 0: static config -> Phase 1+: Supabase table). */
export async function getSkillLogos(): Promise<SkillLogoItem[]> {
  return [...SKILL_LOGOS];
}

export async function getSkillsByCategory(): Promise<Record<SkillCategory, Skill[]>> {
  const skills = await getSkills();
  return {
    frontend: skills.filter((s) => s.category === 'frontend'),
    backend: skills.filter((s) => s.category === 'backend'),
    architecture: skills.filter((s) => s.category === 'architecture'),
    tooling: skills.filter((s) => s.category === 'tooling'),
  };
}

export async function getExperience(): Promise<Experience[]> {
  const validated = validateExperiences(mockExperiences);
  return sortExperiences(validated);
}

export async function getAbout(): Promise<AboutData> {
  const content = validateAboutContent(mockAboutContent);
  const [projects, heroSkills, experiences] = await Promise.all([
    getProjects(),
    getSkillLogos(),
    getExperience(),
  ]);

  return {
    ...content,
    stats: {
      projectCount: projects.length,
      technologyCount: countDistinctTechnologies(
        heroSkills.map((item) => item.label),
        content.extraSkills
      ),
      totalExperienceMonths: computeTotalExperienceMonths(experiences),
    },
  };
}

export async function getServices(): Promise<Service[]> {
  const validated = validateServices(mockServices);
  return [...validated].sort((a, b) => a.order - b.order);
}

/** Returns approved testimonials only, sorted by order ascending then newest first. */
export async function getTestimonials(): Promise<Testimonial[]> {
  const validated = validateTestimonials(mockTestimonials);
  return validated
    .filter((item) => item.status === 'approved')
    .sort(
      (a, b) =>
        a.order - b.order ||
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

/** Returns published posts only, newest first, with derived readingTimeMinutes. */
export async function getPosts(): Promise<Post[]> {
  const validated = validatePosts(mockPosts);
  return validated
    .filter((post) => post.status === 'published')
    .map((post) => ({
      ...post,
      readingTimeMinutes: calculateReadingTimeMinutes(post.body.en),
    }))
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
}

/** Looks up a single published post by slug; returns null for unknown or draft slugs. */
export async function getPostBySlug(slug: string): Promise<Post | null> {
  const posts = await getPosts();
  return posts.find((item) => item.slug === slug) ?? null;
}

/** Returns sorted unique tags derived strictly from published posts. */
export async function getAllTags(): Promise<string[]> {
  const posts = await getPosts();
  const tagSet = new Set<string>();
  for (const post of posts) {
    for (const tag of post.tags) {
      tagSet.add(tag);
    }
  }
  return [...tagSet].sort((a, b) => a.localeCompare(b));
}

/** Returns previous (newer) and next (older) published posts relative to `slug`. */
export async function getAdjacentPosts(slug: string): Promise<AdjacentPosts> {
  const posts = await getPosts();
  const index = posts.findIndex((item) => item.slug === slug);
  if (index === -1) {
    return { previous: null, next: null };
  }
  return {
    previous: posts[index - 1] ?? null,
    next: posts[index + 1] ?? null,
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return validateSiteSettings(mockSiteSettings);
}
