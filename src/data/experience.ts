import type { Experience } from '@/types';

/**
 * PLACEHOLDER experience entries.
 * Replace dates, copy, highlights, and optional links with real records
 * (or load directly from Supabase once Phase 1+ backend is connected).
 */
export const mockExperiences: Experience[] = [
  {
    id: 'exp-freelance',
    kind: 'freelance',
    company: {
      en: 'Freelance Clients',
      ar: 'مشاريع عمل حر',
    },
    role: {
      en: 'Freelance Frontend Developer',
      ar: 'مطور واجهات أمامية مستقل',
    },
    // PLACEHOLDER date range
    startDate: '2025-01',
    endDate: null,
    location: {
      en: 'Remote',
      ar: 'عن بُعد',
    },
    summary: {
      en: 'Placeholder: Designing, building, and launching fast bilingual web applications for independent clients from concept to deployment.',
      ar: 'نص تجريبي: تصميم وبناء وإطلاق تطبيقات ويب سريعة وثنائية اللغة للعملاء المستقلين من مرحلة الفكرة حتى النشر.',
    },
    highlights: [
      {
        en: 'Placeholder: Delivered responsive marketing sites and dashboards end to end, from Figma handoff to production deployment.',
        ar: 'نص تجريبي: تسليم مواقع تعريفية ولوحات تحكم متجاوبة بالكامل من التصميم حتى النشر الفعلي.',
      },
      {
        en: 'Placeholder: Integrated authentication, relational databases, and storage workflows with Supabase.',
        ar: 'نص تجريبي: ربط أنظمة المصادقة وقواعد البيانات وتخزين الملفات باستخدام Supabase.',
      },
      {
        en: 'Placeholder: Optimized accessibility, RTL layout parity, and Core Web Vitals across client deliveries.',
        ar: 'نص تجريبي: تحسين إمكانية الوصول وتوافق اتجاه RTL ومؤشرات أداء الويب عبر المشاريع المسلّمة.',
      },
    ],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    order: 1,
  },
  {
    id: 'exp-personal',
    kind: 'personal',
    company: {
      en: 'Personal Lab',
      ar: 'مختبر المشاريع الشخصية',
    },
    role: {
      en: 'Independent Projects',
      ar: 'مشاريع مستقلة',
    },
    // PLACEHOLDER date range (overlaps intentionally to verify non-double-counted stats)
    startDate: '2024-06',
    endDate: null,
    location: {
      en: 'Self-directed',
      ar: 'مبادرات شخصية',
    },
    summary: {
      en: 'Placeholder: Shipping personal products and exploring interactive WebGL graphics, scroll choreography, and motion systems.',
      ar: 'نص تجريبي: إطلاق منتجات شخصية واستكشاف رسوميات WebGL التفاعلية والحركة المتزامنة مع التمرير.',
    },
    highlights: [
      {
        en: 'Placeholder: Built and deployed original side products with clean component architectures and strict type safety.',
        ar: 'نص تجريبي: بناء وإطلاق مشاريع خاصة بهندسة مكونات منظمة وصرامة كاملة في TypeScript.',
      },
      {
        en: 'Placeholder: Experimented with real-time particle shaders, Three.js scenes, and GSAP ScrollTrigger timelines.',
        ar: 'نص تجريبي: تجربة مظللات الجسيمات الفورية ومشاهد Three.js وتزامن GSAP ScrollTrigger.',
      },
    ],
    stack: ['Three.js', 'GSAP', 'React'],
    order: 2,
  },
  {
    id: 'exp-oplent',
    kind: 'internship',
    company: 'Oplent',
    role: {
      en: 'Frontend Developer Intern',
      ar: 'متدرب تطوير واجهات أمامية',
    },
    // PLACEHOLDER 6-month internship date range
    startDate: '2025-07',
    endDate: '2025-12',
    location: {
      en: 'Cairo, Egypt (Hybrid)',
      ar: 'القاهرة، مصر (عمل هجين)',
    },
    summary: {
      en: 'Placeholder: Contributed to production React and Next.js interfaces during a 6-month internship alongside a collaborative product team.',
      ar: 'نص تجريبي: المساهمة في بناء واجهات React وNext.js إنتاجية خلال تدريب لمدة ٦ أشهر ضمن فريق تطوير متعاون.',
    },
    highlights: [
      {
        en: 'Placeholder: Built reusable UI components and responsive feature views with React, Next.js, and Tailwind CSS.',
        ar: 'نص تجريبي: تطوير مكونات واجهة قابلة لإعادة الاستخدام وشاشات متجاوبة باستخدام React وNext.js وTailwind CSS.',
      },
      {
        en: 'Placeholder: Worked closely with designers and backend engineers in agile sprints to ship weekly milestones.',
        ar: 'نص تجريبي: العمل عن قرب مع المصممين ومهندسي الخلفية ضمن دورات عمل سريعة لتسليم الميزات بانتظام.',
      },
      {
        en: 'Placeholder: Participated in daily pull-request code reviews to maintain accessibility, clarity, and code quality.',
        ar: 'نص تجريبي: المشاركة في مراجعات الشيفرة اليومية للحفاظ على جودة الكود وإمكانية الوصول ووضوح البنية.',
      },
    ],
    stack: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Git'],
    order: 3,
  },
];
