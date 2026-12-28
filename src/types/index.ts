export type Locale = 'en' | 'ar';

export type LocalizedText = Record<Locale, string>;
export type LocalizedStringList = Record<Locale, string[]>;

export type ProjectPattern = 'grid' | 'dots' | 'waves' | 'lines';

export type ProjectImage =
  | {
      kind: 'placeholder';
      seed: string;
      from: string;
      to: string;
      pattern: ProjectPattern;
    }
  | {
      kind: 'remote';
      src: string;
      alt: LocalizedText;
      width: number;
      height: number;
    };

export interface ProjectGithubMeta {
  owner: string;
  repo: string;
  lastSyncedAt?: string;
}

export type ParticleIconId = 'dog' | 'book' | 'dumbbell' | 'growth' | 'generic';

export interface Project {
  id: string;
  slug: string;
  title: LocalizedText;
  category: LocalizedText;
  year: number;
  role: LocalizedText;
  summary: LocalizedText;
  problem: LocalizedText;
  solution: LocalizedText;
  features: LocalizedStringList;
  stack: string[];
  liveUrl?: string;
  repoUrl?: string;
  cover: ProjectImage;
  gallery: ProjectImage[];
  featured: boolean;
  order: number;
  particleIcon?: ParticleIconId;
  github?: ProjectGithubMeta;
  updatedAt?: string;
}

export type SkillCategory = 'frontend' | 'backend' | 'architecture' | 'tooling';

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: 1 | 2 | 3 | 4 | 5;
  yearsOfExperience: number;
  order: number;
}

export type ExperienceKind = 'internship' | 'freelance' | 'personal' | 'job';

export interface Experience {
  id: string;
  kind: ExperienceKind;
  company: string | LocalizedText;
  role: LocalizedText;
  /** ISO year-month string (YYYY-MM). */
  startDate: string;
  /** ISO year-month string (YYYY-MM), or null for present. */
  endDate: string | null;
  location?: LocalizedText;
  summary: LocalizedText;
  highlights: LocalizedText[];
  stack: string[];
  order: number;
  /** HTTPS-only external link. */
  link?: string;
}

export type AboutPhoto = ProjectImage;

export type AboutPortraitConfig =
  | { kind: 'points'; src: string }
  | { kind: 'procedural' };

export interface AboutStats {
  projectCount: number;
  technologyCount: number;
  totalExperienceMonths: number;
}

export interface AboutContent {
  headline: LocalizedText;
  paragraphs: LocalizedText[];
  photo: AboutPhoto;
  portrait: AboutPortraitConfig;
  extraSkills: string[];
  currentlyFocus?: LocalizedText;
}

export interface AboutData extends AboutContent {
  stats: AboutStats;
}

export interface Service {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  deliverables: LocalizedText[];
  stack: string[];
  order: number;
}

export type TestimonialStatus = 'pending' | 'approved';

export interface Testimonial {
  id: string;
  name: string;
  role: LocalizedText;
  company?: string;
  message: LocalizedText;
  rating?: number;
  status: TestimonialStatus;
  createdAt: string;
  order: number;
}

export type PostStatus = 'draft' | 'published';

export interface PostRecord {
  id: string;
  slug: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  /** Markdown content per locale. */
  body: LocalizedText;
  tags: string[];
  publishedAt: string;
  updatedAt?: string;
  status: PostStatus;
  cover: ProjectImage;
}

export interface Post extends PostRecord {
  /** Derived from word count (~200 wpm); never stored in mock/DB records. */
  readingTimeMinutes: number;
}

export interface AdjacentPosts {
  previous: Post | null;
  next: Post | null;
}

export interface Message {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  locale: Locale;
  read: boolean;
  createdAt: string;
}

export type SocialIconKey = 'github' | 'linkedin' | 'x' | 'whatsapp';

export interface SocialLinkItem {
  label: string;
  url: string;
  icon: SocialIconKey;
}

export interface AvailabilityInfo {
  isAvailable: boolean;
  label: LocalizedText;
}

export interface SiteSettings {
  id: string;
  brandName: LocalizedText;
  fullName: LocalizedText;
  headline: LocalizedText;
  availabilityStatus: LocalizedText;
  availability: AvailabilityInfo;
  location: LocalizedText;
  email: string;
  contactEmail: string;
  socialLinks: {
    github: string;
    linkedin: string;
    x: string;
  };
  socials: SocialLinkItem[];
  cvUrl?: string;
  defaultAccentColor: string;
  updatedAt: string;
}
