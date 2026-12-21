import type { Service } from '@/types';

/**
 * PLACEHOLDER services data.
 * Replace copy, deliverables, and stack items once final content is ready.
 */
export const mockServices: Service[] = [
  {
    id: 'srv-frontend',
    title: {
      en: 'Frontend Development',
      ar: 'تطوير الواجهات الأمامية',
    },
    summary: {
      en: 'Placeholder: Fast, accessible, responsive web interfaces built with React, Next.js, TypeScript, and clean RTL/LTR parity.',
      ar: 'نص تجريبي: واجهات ويب سريعة ومتجاوبة وسهلة الوصول مبنية بـ React وNext.js وTypeScript مع تكافؤ كامل بين العربية والإنجليزية.',
    },
    deliverables: [
      {
        en: 'Responsive App Router pages & reusable UI primitives',
        ar: 'صفحات متجاوبة ومكونات واجهة قابلة لإعادة الاستخدام',
      },
      {
        en: 'Semantic HTML, keyboard navigation & WCAG AA contrast',
        ar: 'بنية دلالية سليمة وتنقل بلوحة المفاتيح وتباين WCAG AA',
      },
      {
        en: 'Bilingual typography & logical CSS RTL support',
        ar: 'طباعة ثنائية اللغة ودعم كامل لاتجاه RTL بالخصائص المنطقية',
      },
    ],
    stack: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
    order: 1,
  },
  {
    id: 'srv-fullstack',
    title: {
      en: 'Full-Stack Web Apps',
      ar: 'تطبيقات ويب متكاملة',
    },
    summary: {
      en: 'Placeholder: End-to-end applications featuring authentication, typed database schemas, and secure APIs powered by Supabase, Firebase, or Prisma.',
      ar: 'نص تجريبي: تطبيقات متكاملة تشمل المصادقة وقواعد البيانات الموثقة وواجهات البرمجة الآمنة باستخدام Supabase أو Firebase أو Prisma.',
    },
    deliverables: [
      {
        en: 'Authentication, authorization & row-level security setup',
        ar: 'إعداد أنظمة المصادقة والصلاحيات وأمان البيانات',
      },
      {
        en: 'Database modeling, migrations & validated API routes',
        ar: 'نمذجة قواعد البيانات والترحيلات وواجهات برمجة محمية',
      },
      {
        en: 'Admin workflows, form pipelines & deployment configuration',
        ar: 'مسارات الإدارة ومعالجة النماذج وتجهيز بيئة النشر',
      },
    ],
    stack: ['Supabase', 'Firebase', 'Prisma', 'PostgreSQL'],
    order: 2,
  },
  {
    id: 'srv-interactive',
    title: {
      en: 'Interactive & Animated Experiences',
      ar: 'تجارب تفاعلية وحركة احترافية',
    },
    summary: {
      en: 'Placeholder: Purposeful scroll choreography, WebGL visuals, and smooth motion systems engineered to honor reduced-motion preferences.',
      ar: 'نص تجريبي: حركة متزامنة مع التمرير ومؤثرات WebGL بصرية وتفاعلات سلسة تحترم تفضيلات تقليل الحركة.',
    },
    deliverables: [
      {
        en: 'GSAP ScrollTrigger timelines & micro-interactions',
        ar: 'تسلسلات GSAP ScrollTrigger وتفاعلات دقيقة',
      },
      {
        en: 'Selective WebGL / Three.js hero & canvas scenes',
        ar: 'مشاهد WebGL وThree.js انتقائية وخفيفة الأداء',
      },
      {
        en: 'Live prefers-reduced-motion fallbacks & frame-rate tuning',
        ar: 'بدائل فورية لتقليل الحركة وضبط سلاسة الإطارات',
      },
    ],
    stack: ['GSAP', 'Three.js', 'WebGL', 'Framer Motion'],
    order: 3,
  },
  {
    id: 'srv-performance',
    title: {
      en: 'Performance, Fixes & Redesigns',
      ar: 'الأداء والإصلاحات وإعادة التصميم',
    },
    summary: {
      en: 'Placeholder: Targeted audits, bug fixes, Core Web Vitals tuning, and modern UI refreshes for existing production websites.',
      ar: 'نص تجريبي: تدقيق تقني وإصلاح الأعطال وتحسين سرعة التحميل وتحديث واجهات المواقع القائمة.',
    },
    deliverables: [
      {
        en: 'Bundle, image & rendering performance audits',
        ar: 'تدقيق حجم الحزم والصور وأداء التصيير',
      },
      {
        en: 'Accessibility remediation & cross-device bug fixes',
        ar: 'معالجة ملاحظات إمكانية الوصول وإصلاح أعطال التوافق',
      },
      {
        en: 'Visual modernization without disrupting core flows',
        ar: 'تحديث بصري عصري دون التأثير على المسارات الأساسية',
      },
    ],
    stack: ['Core Web Vitals', 'Accessibility', 'Audits', 'UI Refresh'],
    order: 4,
  },
];
