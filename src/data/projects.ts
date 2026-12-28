import type { Project } from '@/types';

/**
 * PLACEHOLDER PROJECT DATA — Replace copy, years, URLs, and images with real
 * case study details (or load from Supabase / GitHub import in a later phase).
 */
export const mockProjects: Project[] = [
  {
    id: 'proj-wag-and-wander',
    slug: 'wag-and-wander',
    title: {
      en: 'Wag & Wander',
      ar: 'واج آند واندر',
    },
    category: {
      en: 'E-commerce / Pet care',
      ar: 'متجر إلكتروني / رعاية حيوانات أليفة',
    },
    year: 2026,
    role: {
      en: 'Frontend & Full-Stack Developer',
      ar: 'مطور واجهات أمامية وتطوير متكامل',
    },
    summary: {
      en: 'Placeholder copy: A warm, friendly storefront and care-booking platform for a modern pet brand covering daycare, grooming, and curated boutique products.',
      ar: 'محتوى تجريبي: منصة متجر إلكتروني وحجز خدمات رعاية لعلامة متخصصة بالحيوانات الأليفة تشمل الحضانة والعناية والمنتجات المختارة.',
    },
    problem: {
      en: 'Placeholder copy: Pet owners had to message separately for daycare slots, grooming times, and product stock, causing slow bookings and missed orders.',
      ar: 'محتوى تجريبي: كان أصحاب الحيوانات يضطرون للتواصل بشكل منفصل لمعرفة مواعيد الحضانة والعناية وتوفر المنتجات، مما كان يبطئ الحجوزات والطلبات.',
    },
    solution: {
      en: 'Placeholder copy: Combined a streamlined shopping catalog with unified service booking flows, clear pricing, and mobile-first navigation tailored for busy owners.',
      ar: 'محتوى تجريبي: تم دمج كتالوج تسوق بسيط مع خطوات حجز موحدة للخدمات وتسعير واضح وتجربة استخدام سلسة على الهاتف.',
    },
    features: {
      en: [
        'Bilingual boutique catalog with instant category filtering',
        'Unified daycare and grooming booking flow',
        'Mobile-first cart and checkout experience',
        'Admin-ready product and service data structure',
      ],
      ar: [
        'كتالوج متجر ثنائي اللغة مع تصفية فورية حسب الفئة',
        'مسار حجز موحد لخدمات الحضانة والعناية',
        'سلة تسوق وإتمام طلب مصممة للهاتف أولاً',
        'بنية بيانات جاهزة للربط بلوحة الإدارة',
      ],
    },
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    cover: {
      kind: 'placeholder',
      seed: 'wag-and-wander-cover',
      from: '#ea580c',
      to: '#fb7185',
      pattern: 'dots',
    },
    gallery: [
      {
        kind: 'placeholder',
        seed: 'wag-and-wander-shop',
        from: '#f97316',
        to: '#f43f5e',
        pattern: 'grid',
      },
      {
        kind: 'placeholder',
        seed: 'wag-and-wander-booking',
        from: '#c2410c',
        to: '#fb923c',
        pattern: 'waves',
      },
      {
        kind: 'placeholder',
        seed: 'wag-and-wander-mobile',
        from: '#e11d48',
        to: '#fb7185',
        pattern: 'lines',
      },
    ],
    featured: true,
    order: 1,
    particleIcon: 'dog',
    updatedAt: '2026-10-01T10:00:00Z',
  },
  {
    id: 'proj-super-studio',
    slug: 'super-studio',
    title: {
      en: 'Super Studio',
      ar: 'سوبر ستوديو',
    },
    category: {
      en: 'Agency website',
      ar: 'موقع وكالة رقمية',
    },
    year: 2026,
    role: {
      en: 'Frontend Developer & Motion Engineer',
      ar: 'مطور واجهات أمامية وحركة تفاعلية',
    },
    summary: {
      en: 'Placeholder copy: A bold digital agency site presenting social media campaigns, creative production, and technical web solutions in one cohesive showcase.',
      ar: 'محتوى تجريبي: موقع وكالة رقمية جريء يستعرض حملات التواصل الاجتماعي والإنتاج الإبداعي والحلول التقنية في تجربة بصرية متماسكة.',
    },
    problem: {
      en: 'Placeholder copy: The agency needed a single credible online home to highlight both creative social work and engineering capabilities without cluttering the story.',
      ar: 'محتوى تجريبي: احتاجت الوكالة إلى واجهة رقمية موحدة تبرز أعمال السوشيال ميديا والإبداع بجانب القدرات التقنية بدون تشتيت.',
    },
    solution: {
      en: 'Placeholder copy: Built an expressive, high-contrast editorial site with paced scroll reveals, clear service pillars, and fast bilingual routing.',
      ar: 'محتوى تجريبي: تم بناء موقع تحريري واضح بتباين قوي وانتقالات مدروسة مع التمرير وهيكلة واضحة للخدمات ودعم سريع للغتين.',
    },
    features: {
      en: [
        'Editorial showcase for campaigns and web builds',
        'Choreographed GSAP scroll transitions with reduced-motion support',
        'Clear service pillars and structured inquiry path',
        'Full RTL and LTR layout parity',
      ],
      ar: [
        'عرض تحريري للحملات والمشاريع البرمجية',
        'انتقالات GSAP متناغمة مع احترام تقليل الحركة',
        'عرض واضح لمحاور الخدمات ومسار تواصل مباشر',
        'توافق كامل بين الاتجاهين العربي والإنجليزي',
      ],
    },
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'GSAP'],
    cover: {
      kind: 'placeholder',
      seed: 'super-studio-cover',
      from: '#7c3aed',
      to: '#2563eb',
      pattern: 'grid',
    },
    gallery: [
      {
        kind: 'placeholder',
        seed: 'super-studio-services',
        from: '#6d28d9',
        to: '#4f46e5',
        pattern: 'lines',
      },
      {
        kind: 'placeholder',
        seed: 'super-studio-campaigns',
        from: '#4338ca',
        to: '#3b82f6',
        pattern: 'dots',
      },
      {
        kind: 'placeholder',
        seed: 'super-studio-contact',
        from: '#5b21b6',
        to: '#1d4ed8',
        pattern: 'waves',
      },
    ],
    featured: true,
    order: 2,
    particleIcon: 'growth',
    updatedAt: '2026-09-12T10:00:00Z',
  },
  {
    id: 'proj-coach-gym',
    slug: 'coach-gym',
    title: {
      en: 'Coach Gym',
      ar: 'كوتش جيم',
    },
    category: {
      en: 'Fitness website',
      ar: 'موقع لياقة بدنية',
    },
    year: 2025,
    role: {
      en: 'Frontend Developer',
      ar: 'مطور واجهات أمامية',
    },
    summary: {
      en: 'Placeholder copy: An energetic gym website highlighting training programs, membership tiers, class schedules, and direct trial sign-up.',
      ar: 'محتوى تجريبي: موقع نادي رياضي حيوي يعرض البرامج التدريبية وباقات الاشتراك وجداول الحصص والتسجيل السريع لحصة تجريبية.',
    },
    problem: {
      en: 'Placeholder copy: Prospective members struggled to compare plans and locate class schedules on mobile, leading to drop-offs before contacting the gym.',
      ar: 'محتوى تجريبي: كان المشتركون المحتملون يجدون صعوبة في مقارنة الباقات ومعرفة مواعيد الحصص عبر الهاتف قبل التواصل مع النادي.',
    },
    solution: {
      en: 'Placeholder copy: Crafted a crisp, high-energy landing experience with readable plan comparisons, quick schedule scanning, and bold typographic hierarchy.',
      ar: 'محتوى تجريبي: تم تصميم تجربة واضحة وحيوية بمقارنة سهلة للباقات وجدول حصص سريع القراءة وتسلسل بصري قوي.',
    },
    features: {
      en: [
        'Side-by-side membership plan comparison',
        'Scannable weekly training schedule layout',
        'High-contrast athletic palette in dark and light views',
        'Lightweight motion tuned for mobile performance',
      ],
      ar: [
        'مقارنة مباشرة وواضحة بين باقات الاشتراك',
        'عرض منظم وسهل القراءة لجدول التدريب الأسبوعي',
        'ألوان رياضية عالية التباين ومريحة للقراءة',
        'حركة خفيفة محسّنة للأداء على الهواتف',
      ],
    },
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'GSAP'],
    cover: {
      kind: 'placeholder',
      seed: 'coach-gym-cover',
      from: '#65a30d',
      to: '#14532d',
      pattern: 'lines',
    },
    gallery: [
      {
        kind: 'placeholder',
        seed: 'coach-gym-programs',
        from: '#84cc16',
        to: '#166534',
        pattern: 'grid',
      },
      {
        kind: 'placeholder',
        seed: 'coach-gym-plans',
        from: '#4d7c0f',
        to: '#052e16',
        pattern: 'dots',
      },
      {
        kind: 'placeholder',
        seed: 'coach-gym-schedule',
        from: '#3f6212',
        to: '#14532d',
        pattern: 'waves',
      },
    ],
    featured: true,
    order: 3,
    particleIcon: 'dumbbell',
    updatedAt: '2025-11-20T10:00:00Z',
  },
  {
    id: 'proj-maktabat-al-safwa',
    slug: 'maktabat-al-safwa',
    title: {
      en: 'Maktabat Al-Safwa',
      ar: 'مكتبة الصفوة',
    },
    category: {
      en: 'Business website',
      ar: 'موقع تجاري / مكتبة',
    },
    year: 2025,
    role: {
      en: 'Frontend & Full-Stack Developer',
      ar: 'مطور واجهات أمامية وتطوير متكامل',
    },
    summary: {
      en: 'Placeholder copy: A calm, reading-first website for a local bookstore and library showcasing curated collections, stationery, and branch details.',
      ar: 'محتوى تجريبي: موقع هادئ يركز على القراءة لمكتبة محلية يعرض المجموعات المختارة والأدوات المكتبية وتفاصيل الفروع.',
    },
    problem: {
      en: 'Placeholder copy: Readers had no quick online way to browse categories, check seasonal book lists, or find branch hours and contact info.',
      ar: 'محتوى تجريبي: لم يكن لدى القراء وسيلة سريعة عبر الإنترنت لتصفح الأقسام أو القوائم الموسمية أو معرفة مواعيد الفروع ووسائل التواصل.',
    },
    solution: {
      en: 'Placeholder copy: Delivered a warm, typography-driven web presence with Arabic-first readability, organized category shelves, and clear inquiry details.',
      ar: 'محتوى تجريبي: تم تقديم موقع دافئ يركز على وضوح الخط العربي وتنظيم الأقسام وتسهيل الوصول لبيانات الفروع والتواصل.',
    },
    features: {
      en: [
        'Arabic-first typographic layout and balanced RTL spacing',
        'Organized book and stationery category shelves',
        'Fast static generation for instant page loads',
        'Structured data schema prepared for future catalog sync',
      ],
      ar: [
        'تصميم يولي أولوية للخط العربي وتوازن المسافات في RTL',
        'أقسام منظمة للكتب والأدوات المكتبية',
        'توليد ثابت سريع لفتح الصفحات فوراً',
        'بنية بيانات مجهزة لمزامنة الكتالوج مستقبلاً',
      ],
    },
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    cover: {
      kind: 'placeholder',
      seed: 'maktabat-al-safwa-cover',
      from: '#d97706',
      to: '#451a03',
      pattern: 'waves',
    },
    gallery: [
      {
        kind: 'placeholder',
        seed: 'maktabat-al-safwa-shelves',
        from: '#b45309',
        to: '#78350f',
        pattern: 'grid',
      },
      {
        kind: 'placeholder',
        seed: 'maktabat-al-safwa-books',
        from: '#f59e0b',
        to: '#78350f',
        pattern: 'dots',
      },
      {
        kind: 'placeholder',
        seed: 'maktabat-al-safwa-branch',
        from: '#92400e',
        to: '#451a03',
        pattern: 'lines',
      },
    ],
    featured: true,
    order: 4,
    particleIcon: 'book',
    updatedAt: '2025-08-15T10:00:00Z',
  },
];
