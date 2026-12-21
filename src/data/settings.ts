import type { SiteSettings } from '@/types';

/**
 * PLACEHOLDER site settings and contact links.
 * Replace placeholder email and social URLs with real profiles.
 * Set `cvUrl` to a valid `https://` URL to display the optional CV button in Contact.
 */
export const mockSiteSettings: SiteSettings = {
  id: 'site-settings-default',
  brandName: {
    en: 'Ahmed Gharib',
    ar: 'أحمد غريب',
  },
  fullName: {
    en: 'Ahmed Gharib',
    ar: 'أحمد غريب',
  },
  headline: {
    en: 'Frontend Developer',
    ar: 'مطور واجهات أمامية',
  },
  availabilityStatus: {
    en: 'Available for select freelance & full-time roles',
    ar: 'متاح لمشاريع مختارة وفرص عمل بدوام كامل',
  },
  availability: {
    isAvailable: true,
    label: {
      en: 'Available for new projects & full-time roles',
      ar: 'متاح لمشاريع جديدة وفرص عمل بدوام كامل',
    },
  },
  location: {
    en: 'Cairo, Egypt — Remote Worldwide',
    ar: 'القاهرة، مصر — متاح للعمل عن بُعد',
  },
  email: 'hello@ahmedgharib.dev',
  contactEmail: 'hello@ahmedgharib.dev',
  socialLinks: {
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    x: 'https://x.com',
  },
  socials: [
    {
      label: 'GitHub',
      url: 'https://github.com',
      icon: 'github',
    },
    {
      label: 'LinkedIn',
      url: 'https://linkedin.com',
      icon: 'linkedin',
    },
    {
      label: 'X',
      url: 'https://x.com',
      icon: 'x',
    },
    {
      label: 'WhatsApp',
      url: 'https://wa.me/201000000000',
      icon: 'whatsapp',
    },
  ],
  defaultAccentColor: '#b9ff2c',
  updatedAt: '2026-10-01T00:00:00Z',
};
