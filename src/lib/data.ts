import { mockExperiences } from '@/data/experience';
import { mockPosts } from '@/data/posts';
import { mockProjects } from '@/data/projects';
import { mockServices } from '@/data/services';
import { mockSiteSettings } from '@/data/settings';
import { mockSkills } from '@/data/skills';
import { mockTestimonials } from '@/data/testimonials';
import { SKILL_LOGOS, type SkillLogoItem } from '@/lib/particles/skills.config';
import type {
  Experience,
  Locale,
  Message,
  Post,
  Project,
  Service,
  SiteSettings,
  Skill,
  SkillCategory,
  Testimonial,
} from '@/types';

/**
 * Data Access Layer (Phase 0: Mock Data -> Phase 1+: Supabase).
 * Components call only these async functions so swapping to Supabase requires zero UI edits.
 */

export async function getProjects(): Promise<Project[]> {
  return [...mockProjects].sort((a, b) => b.year - a.year);
}

export async function getFeaturedProjects(): Promise<Project[]> {
  const projects = await getProjects();
  return projects.filter((project) => project.featured);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const project = mockProjects.find((item) => item.slug === slug);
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

export async function getExperiences(): Promise<Experience[]> {
  return [...mockExperiences].sort((a, b) => a.order - b.order);
}

export async function getServices(): Promise<Service[]> {
  return [...mockServices].sort((a, b) => a.order - b.order);
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return mockTestimonials.filter((item) => item.status === 'approved');
}

export async function getPosts(): Promise<Post[]> {
  return mockPosts
    .filter((post) => post.published)
    .sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const post = mockPosts.find((item) => item.slug === slug && item.published);
  return post ?? null;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return mockSiteSettings;
}

export async function submitContactMessage(
  input: Omit<Message, 'id' | 'read' | 'createdAt'> & { locale: Locale }
): Promise<Message> {
  // Phase 2: Insert into Supabase `messages` table via server-only client.
  return {
    id: `msg-${crypto.randomUUID()}`,
    ...input,
    read: false,
    createdAt: new Date().toISOString(),
  };
}

export interface NewTestimonialInput {
  authorName: string;
  authorRole: string;
  company: string;
  quote: string;
  projectRef?: string;
  locale: Locale;
}

export async function submitTestimonial(
  input: NewTestimonialInput
): Promise<Testimonial> {
  // Phase 2: Insert into Supabase `testimonials` table with server-enforced status: 'pending'.
  return {
    id: `test-${crypto.randomUUID()}`,
    authorName: { en: input.authorName, ar: input.authorName },
    authorRole: { en: input.authorRole, ar: input.authorRole },
    company: { en: input.company, ar: input.company },
    quote: { en: input.quote, ar: input.quote },
    ...(input.projectRef ? { projectRef: input.projectRef } : {}),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
}
