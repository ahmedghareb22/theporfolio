export type Locale = 'en' | 'ar';

export type LocalizedText = Record<Locale, string>;
export type LocalizedStringList = Record<Locale, string[]>;

export interface Project {
  id: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  role: LocalizedText;
  client: LocalizedText;
  year: number;
  category: 'frontend' | 'fullstack' | 'design-system';
  stack: string[];
  featured: boolean;
  liveUrl?: string;
  repoUrl?: string;
  coverAlt: LocalizedText;
  metrics: LocalizedText;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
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

export interface Experience {
  id: string;
  company: LocalizedText;
  role: LocalizedText;
  employmentType: 'internship' | 'full-time' | 'contract' | 'freelance';
  location: LocalizedText;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  summary: LocalizedText;
  highlights: LocalizedStringList;
  stack: string[];
  order: number;
}

export interface Service {
  id: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  deliverables: LocalizedStringList;
  timeline: LocalizedText;
  order: number;
}

export type TestimonialStatus = 'pending' | 'approved';

export interface Testimonial {
  id: string;
  authorName: LocalizedText;
  authorRole: LocalizedText;
  company: LocalizedText;
  quote: LocalizedText;
  projectRef?: string;
  status: TestimonialStatus;
  createdAt: string;
}

export interface Post {
  id: string;
  slug: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  content: LocalizedText;
  category: LocalizedText;
  tags: string[];
  readingTimeMinutes: number;
  published: boolean;
  publishedAt: string;
  updatedAt: string;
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

export interface SiteSettings {
  id: string;
  brandName: LocalizedText;
  fullName: LocalizedText;
  headline: LocalizedText;
  availabilityStatus: LocalizedText;
  location: LocalizedText;
  email: string;
  socialLinks: {
    github: string;
    linkedin: string;
    x: string;
  };
  defaultAccentColor: string;
  updatedAt: string;
}
