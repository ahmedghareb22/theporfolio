import type { Testimonial } from '@/types';

/**
 * PLACEHOLDER testimonials data (4 approved + 1 pending).
 * Replace with real client quotes (or Supabase rows) once collected.
 * The pending entry below MUST never be returned by `getTestimonials()`.
 */
export const mockTestimonials: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Tarek El-Masry',
    role: {
      en: 'Engineering Lead',
      ar: 'قائد فريق الهندسة',
    },
    company: 'NileStack Digital Labs',
    message: {
      en: 'Placeholder: Ahmed jumped into our codebase quickly and shipped clean, well-typed Next.js features with great attention to RTL edge cases.',
      ar: 'نص تجريبي: انضم أحمد إلى مشروعنا بسرعة وسلّم ميزات متقنة بـ Next.js مع اهتمام ملحوظ بتفاصيل دعم RTL.',
    },
    rating: 5,
    status: 'approved',
    createdAt: '2026-01-12T10:00:00Z',
    order: 1,
  },
  {
    id: 'test-2',
    name: 'Nadia Al-Harbi',
    role: {
      en: 'Head of Product Design',
      ar: 'رئيسة تصميم المنتجات',
    },
    company: 'Mizan FinTech',
    message: {
      en: 'Placeholder: Thoughtful typography, smooth interactions, and consistent Arabic readability made our design system feel effortless across every screen.',
      ar: 'نص تجريبي: الطباعة المدروسة والتفاعلات السلسة وجودة القراءة العربية جعلت نظام التصميم لدينا متناسقاً وسهلاً على جميع الشاشات.',
    },
    rating: 5,
    status: 'approved',
    createdAt: '2026-03-18T14:20:00Z',
    order: 2,
  },
  {
    id: 'test-3',
    name: 'Daniel Mercer',
    role: {
      en: 'Creative Director',
      ar: 'المدير الإبداعي',
    },
    company: 'Ruya Cultural Foundation',
    message: {
      en: 'Placeholder: Translated our exhibition concept into a fast, expressive web experience without sacrificing accessibility or mobile frame rates.',
      ar: 'نص تجريبي: نجح في تحويل فكرة معرضنا إلى تجربة ويب سريعة ومعبّرة دون التضحية بإمكانية الوصول أو سلاسة الأداء على الهواتف.',
    },
    rating: 5,
    status: 'approved',
    createdAt: '2025-12-10T09:15:00Z',
    order: 3,
  },
  {
    id: 'test-4',
    name: 'Salma Hegazy',
    role: {
      en: 'Operations Founder',
      ar: 'مؤسسة العمليات',
    },
    company: 'Wasl Collective',
    message: {
      en: 'Placeholder: Clear communication from kickoff to launch. Our booking flow is much faster, easier to maintain, and works cleanly in both languages.',
      ar: 'نص تجريبي: تواصل واضح من البداية حتى الإطلاق. مسار الحجز لدينا أصبح أسرع وأسهل في الصيانة ويعمل بسلاسة باللغتين.',
    },
    rating: 4,
    status: 'approved',
    createdAt: '2025-09-02T16:40:00Z',
    order: 4,
  },
  {
    id: 'test-pending-internal',
    name: 'Pending Reviewer',
    role: {
      en: 'Client',
      ar: 'عميل',
    },
    company: 'Draft Studio',
    message: {
      en: 'Placeholder pending testimonial awaiting moderation review and must never render publicly.',
      ar: 'شهادة تجريبية قيد المراجعة ويجب ألا تظهر للعامة أبداً.',
    },
    rating: 5,
    status: 'pending',
    createdAt: '2026-12-15T12:00:00Z',
    order: 99,
  },
];
