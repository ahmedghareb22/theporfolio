import { mockExperiences } from '@/data/experience';
import { mockPosts } from '@/data/posts';
import { mockProjects } from '@/data/projects';
import { mockServices } from '@/data/services';
import { mockSiteSettings } from '@/data/settings';
import { mockSkills } from '@/data/skills';
import { mockTestimonials } from '@/data/testimonials';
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
 * Data Access Layer (Phase 0: Mock Data -> Phase 1+: Supabase)
 *
 * Every function returns a Promise matching the exact shape expected from
 * future Supabase table queries so components never need to be refactored
 * when swapping mock data for a live Postgres database.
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

export async function getSkillsByCategory(): Promise<
  Record<SkillCategory, Skill[]>
> {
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
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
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
  // Phase 1+: Insert into Supabase `messages` table via Server Action / Route Handler
  return {
    id: `msg-${Date.now()}`,
    ...input,
    read: false,
    createdAt: new Date().toISOString(),
  };
}
