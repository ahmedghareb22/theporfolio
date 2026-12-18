import type { Experience } from '@/types';

export const mockExperiences: Experience[] = [
  {
    id: 'exp-1',
    company: {
      en: 'NileStack Digital Labs',
      ar: 'مختبرات نايل ستاك الرقمية',
    },
    role: {
      en: 'Frontend & Full-Stack Engineering Intern',
      ar: 'متدرب هندسة واجهات أمامية وتطوير ويب متكامل',
    },
    employmentType: 'internship',
    location: {
      en: 'Cairo, Egypt (Hybrid)',
      ar: 'القاهرة، مصر (عمل هجين)',
    },
    startDate: '2025-07-01',
    endDate: '2025-12-31',
    isCurrent: false,
    summary: {
      en: 'Completed an intensive 6-month engineering internship contributing directly to production Next.js client applications, shared UI primitives, and API integration.',
      ar: 'أتممت تدريباً هندسياً مكثفاً لمدة ٦ أشهر ساهمت خلاله بشكل مباشر في تطوير تطبيقات إنتاجية بـ Next.js وبناء مكونات واجهة مشتركة وربط واجهات البرمجة.',
    },
    highlights: {
      en: [
        'Shipped 12+ responsive dashboard views using Next.js App Router, TypeScript, and Tailwind CSS.',
        'Refactored bilingual Arabic/English form validation and RTL layout alignment across core flows.',
        'Collaborated with backend engineers to integrate PostgreSQL-backed REST endpoints and reduce bundle size by 18%.',
      ],
      ar: [
        'إطلاق أكثر من ١٢ شاشة لوحة تحكم متجاوبة باستخدام Next.js App Router وTypeScript وTailwind CSS.',
        'إعادة هيكلة التحقق من النماذج ثنائية اللغة وتحسين محاذاة اتجاه RTL عبر المسارات الأساسية.',
        'التعاون مع مهندسي الخلفية لربط نقاط النهاية المبنية على PostgreSQL وتقليص حجم الحزمة بنسبة ١٨٪.',
      ],
    },
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Git'],
    order: 1,
  },
];
