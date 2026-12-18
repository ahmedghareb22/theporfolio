import type { Service } from '@/types';

export const mockServices: Service[] = [
  {
    id: 'srv-1',
    slug: 'web-application-engineering',
    title: {
      en: 'Full-Stack Web Applications',
      ar: 'تطوير تطبيقات الويب المتكاملة',
    },
    summary: {
      en: 'End-to-end production web products built with Next.js, strict TypeScript, and scalable database architectures.',
      ar: 'بناء منتجات ويب إنتاجية متكاملة باستخدام Next.js وTypeScript وقواعد بيانات قابلة للتوسع.',
    },
    deliverables: {
      en: [
        'App Router architecture & server-rendered data flows',
        'Authentication, database modeling & API routes',
        'SEO, Core Web Vitals & deployment readiness',
      ],
      ar: [
        'هيكلة App Router وتدفقات البيانات من الخادم',
        'المصادقة، نمذجة قواعد البيانات، وواجهات البرمجة',
        'تهيئة محركات البحث وأداء Core Web Vitals والنشر',
      ],
    },
    timeline: {
      en: '4 – 8 weeks',
      ar: '٤ – ٨ أسابيع',
    },
    order: 1,
  },
  {
    id: 'srv-2',
    slug: 'bilingual-design-systems',
    title: {
      en: 'Bilingual Design Systems (EN/AR)',
      ar: 'أنظمة التصميم ثنائية اللغة',
    },
    summary: {
      en: 'Cohesive component libraries crafted with logical CSS, WCAG AA contrast, and seamless RTL/LTR parity.',
      ar: 'مكتبات مكونات متناسقة تعتمد الخصائص المنطقية وتباين WCAG AA وتكافؤاً تاماً بين العربية والإنجليزية.',
    },
    deliverables: {
      en: [
        'Design token architecture & dark/light theming',
        'Accessible keyboard-navigable UI primitives',
        'Typography pairing for Latin and Arabic scripts',
      ],
      ar: [
        'منظومة متغيرات التصميم والوضع الداكن والفاتح',
        'مكونات واجهة متاحة ومتوافقة مع لوحة المفاتيح',
        'تناسق الخطوط للغتين العربية والإنجليزية',
      ],
    },
    timeline: {
      en: '2 – 4 weeks',
      ar: '٢ – ٤ أسابيع',
    },
    order: 2,
  },
  {
    id: 'srv-3',
    slug: 'interactive-brand-experiences',
    title: {
      en: 'Interactive Frontend & Motion',
      ar: 'واجهات تفاعلية وحركة احترافية',
    },
    summary: {
      en: 'Purposeful choreography, smooth scroll storytelling, and lightweight 3D accents that stay fast on every device.',
      ar: 'حركة مدروسة وتمرير سلس ولمسات ثلاثية الأبعاد خفيفة تحافظ على سرعة الأداء على كافة الأجهزة.',
    },
    deliverables: {
      en: [
        'GSAP & Framer Motion micro-interaction systems',
        'Reduced-motion safe animation architecture',
        'Selective WebGL / Three.js hero integration',
      ],
      ar: [
        'تفاعلات دقيقة عبر GSAP وFramer Motion',
        'احترام تفضيلات تقليل الحركة في كل العناصر',
        'دمج انتقائي لعناصر Three.js في الواجهات',
      ],
    },
    timeline: {
      en: '2 – 5 weeks',
      ar: '٢ – ٥ أسابيع',
    },
    order: 3,
  },
];
