import type { SiteSettings } from '@/types';

export const mockSiteSettings: SiteSettings = {
  id: 'site-settings-default',
  brandName: {
    en: 'Kareem Mansour',
    ar: 'كريم منصور',
  },
  fullName: {
    en: 'Kareem Mansour',
    ar: 'كريم منصور',
  },
  headline: {
    en: 'Frontend & Full-Stack Developer',
    ar: 'مطور واجهات أمامية وتطبيقات ويب متكاملة',
  },
  availabilityStatus: {
    en: 'Available for select freelance & full-time roles',
    ar: 'متاح لمشاريع مختارة وفرص عمل بدوام كامل',
  },
  location: {
    en: 'Cairo, Egypt — Remote Worldwide',
    ar: 'القاهرة، مصر — متاح للعمل عن بُعد',
  },
  email: 'hello@kareemmansour.dev',
  socialLinks: {
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    x: 'https://x.com',
  },
  defaultAccentColor: '#b9ff2c',
  updatedAt: '2026-10-01T00:00:00Z',
};
