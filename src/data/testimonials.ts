import type { Testimonial } from '@/types';

export const mockTestimonials: Testimonial[] = [
  {
    id: 'test-1',
    authorName: {
      en: 'Tarek El-Masry',
      ar: 'طارق المصري',
    },
    authorRole: {
      en: 'Engineering Lead',
      ar: 'قائد فريق الهندسة',
    },
    company: {
      en: 'NileStack Digital Labs',
      ar: 'مختبرات نايل ستاك الرقمية',
    },
    quote: {
      en: 'Kareem stepped into our production codebase during his internship and shipped clean, well-typed Next.js features from week two. His attention to RTL edge cases saved our team dozens of hours.',
      ar: 'انضم كريم إلى بيئة العمل الإنتاجية خلال تدريبه وبدأ بتسليم ميزات متقنة بـ Next.js منذ الأسبوع الثاني. اهتمامه بتفاصيل دعم RTL وفّر على فريقنا عشرات الساعات.',
    },
    projectRef: 'khatwa-analytics-workspace',
    status: 'approved',
    createdAt: '2026-01-12T10:00:00Z',
  },
  {
    id: 'test-2',
    authorName: {
      en: 'Nadia Al-Harbi',
      ar: 'نادية الحربي',
    },
    authorRole: {
      en: 'Head of Product Design',
      ar: 'رئيسة تصميم المنتجات',
    },
    company: {
      en: 'Mizan FinTech',
      ar: 'ميزان للتقنية المالية',
    },
    quote: {
      en: 'Rarely do you find an engineer who treats typography, spacing, and Arabic readability with the same rigor as backend state management. Our design system feels effortless now.',
      ar: 'نادراً ما تجد مهندساً يعامل التايبوجرافي والتباعد وجودة القراءة العربية بنفس الدقة التي يعامل بها إدارة الحالة. نظام التصميم لدينا أصبح سلساً للغاية.',
    },
    projectRef: 'mizan-design-system',
    status: 'approved',
    createdAt: '2026-06-15T14:20:00Z',
  },
  {
    id: 'test-3',
    authorName: {
      en: 'Daniel Mercer',
      ar: 'دانيال ميرسر',
    },
    authorRole: {
      en: 'Creative Director',
      ar: 'المدير الإبداعي',
    },
    company: {
      en: 'Ruya Cultural Foundation',
      ar: 'مؤسسة رؤيا الثقافية',
    },
    quote: {
      en: 'Kareem translated our architectural exhibition into a fast, tactile web experience without sacrificing accessibility or mobile frame rates.',
      ar: 'نجح كريم في تحويل معرضنا المعماري إلى تجربة ويب سريعة وملموسة دون التضحية بإمكانية الوصول أو سلاسة الأداء على الهواتف.',
    },
    projectRef: 'ruya-spatial-archive',
    status: 'approved',
    createdAt: '2025-12-10T09:15:00Z',
  },
  {
    id: 'test-4',
    authorName: {
      en: 'Salma Hegazy',
      ar: 'سلمى حجازي',
    },
    authorRole: {
      en: 'Operations Founder',
      ar: 'مؤسسة العمليات',
    },
    company: {
      en: 'Wasl Collective',
      ar: 'مجموعة وصل الإبداعية',
    },
    quote: {
      en: 'Our studio booking workflow went from fragile spreadsheets to a rock-solid automated platform. Communication was clear and every milestone landed on schedule.',
      ar: 'انتقل نظام حجز الاستوديوهات لدينا من جداول متفرقة إلى منصة مؤتمتة وموثوقة. التواصل كان واضحاً وكل مرحلة سُلّمت في موعدها.',
    },
    projectRef: 'wasl-booking-engine',
    status: 'approved',
    createdAt: '2025-09-02T16:40:00Z',
  },
];
