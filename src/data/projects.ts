import type { Project } from '@/types';

export const mockProjects: Project[] = [
  {
    id: 'proj-1',
    slug: 'khatwa-analytics-workspace',
    title: {
      en: 'Khatwa Analytics Workspace',
      ar: 'منصة خطوة لتحليلات المنتجات',
    },
    summary: {
      en: 'Multi-tenant SaaS analytics dashboard engineered for sub-50ms filter transitions and real-time cohort exploration.',
      ar: 'لوحة تحليلات متعددة المستأجرين مصممة لاستجابة فورية دون ٥٠ مللي ثانية واستكشاف سلوك المستخدمين لحظياً.',
    },
    description: {
      en: 'Designed and built a modular analytics interface featuring virtualized data tables, keyboard-first command navigation, and optimistic workspace sharing backed by PostgreSQL.',
      ar: 'تصميم وبناء واجهة تحليلات معيارية تتضمن جداول بيانات افتراضية، وتنقلاً سريعاً عبر لوحة المفاتيح، ومشاركة فورية لمساحات العمل.',
    },
    role: {
      en: 'Lead Frontend & Full-Stack Engineer',
      ar: 'مهندس واجهات أمامية وتطوير متكامل',
    },
    client: {
      en: 'Khatwa Cloud',
      ar: 'خطوة كلاود',
    },
    year: 2026,
    category: 'fullstack',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'GSAP'],
    featured: true,
    liveUrl: 'https://example.com/khatwa',
    repoUrl: 'https://github.com/example/khatwa',
    coverAlt: {
      en: 'Khatwa Analytics Workspace interface preview',
      ar: 'معاينة واجهة منصة خطوة للتحليلات',
    },
    metrics: {
      en: 'Reduced median dashboard load time by 62% across 14k weekly sessions.',
      ar: 'تقليص زمن تحميل لوحة التحكم بنسبة ٦٢٪ عبر ١٤ ألف جلسة أسبوعية.',
    },
    publishedAt: '2026-08-14',
    createdAt: '2026-08-14T10:00:00Z',
    updatedAt: '2026-09-01T12:00:00Z',
  },
  {
    id: 'proj-2',
    slug: 'mizan-design-system',
    title: {
      en: 'Mizan Bilingual Design System',
      ar: 'نظام تصميم ميزان ثنائي اللغة',
    },
    summary: {
      en: 'Accessible RTL/LTR component library and token pipeline built for Arabic-first and English enterprise web apps.',
      ar: 'مكتبة مكونات متوافقة مع الاتجاهين العربي والإنجليزي مع منظومة متغيرات تصميم موحدة لتطبيقات المؤسسات.',
    },
    description: {
      en: 'Architected 38 accessible UI primitives using CSS logical properties, automated contrast checks, and synchronized Figma-to-code design tokens.',
      ar: 'بناء ٣٨ مكوناً قياسياً باستخدام الخصائص المنطقية في CSS وفحوصات التباين التلقائية ومزامنة متغيرات التصميم.',
    },
    role: {
      en: 'Design Systems Engineer',
      ar: 'مهندس أنظمة التصميم',
    },
    client: {
      en: 'Mizan FinTech',
      ar: 'ميزان للتقنية المالية',
    },
    year: 2026,
    category: 'design-system',
    stack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Radix UI', 'Storybook'],
    featured: true,
    liveUrl: 'https://example.com/mizan',
    coverAlt: {
      en: 'Mizan Bilingual Design System component grid',
      ar: 'شبكة مكونات نظام تصميم ميزان ثنائي اللغة',
    },
    metrics: {
      en: 'Adopted across 4 product squads, cutting new feature UI delivery time by 40%.',
      ar: 'تم اعتماده في ٤ فرق تطوير، مما قلص وقت تسليم الواجهات بنسبة ٤٠٪.',
    },
    publishedAt: '2026-05-20',
    createdAt: '2026-05-20T09:00:00Z',
    updatedAt: '2026-06-10T15:30:00Z',
  },
  {
    id: 'proj-3',
    slug: 'ruya-spatial-archive',
    title: {
      en: 'Ruya Architectural Archive',
      ar: 'أرشيف رؤيا المعماري التفاعلي',
    },
    summary: {
      en: 'Interactive WebGL exhibition showcasing contemporary Middle Eastern brutalist and modernist architecture.',
      ar: 'معرض تفاعلي بتقنية WebGL يستعرض العمارة الحديثة والمعاصرة في المنطقة بأسلوب بصري غامر.',
    },
    description: {
      en: 'Combined smooth inertial scrolling with a lightweight Three.js camera rig and instant editorial case study transitions.',
      ar: 'دمج التمرير السلس مع مشاهد ثلاثية الأبعاد خفيفة الوزن وانتقالات تحريرية سريعة بين دراسات الحالة.',
    },
    role: {
      en: 'Creative Frontend Developer',
      ar: 'مطور واجهات إبداعية',
    },
    client: {
      en: 'Ruya Cultural Foundation',
      ar: 'مؤسسة رؤيا الثقافية',
    },
    year: 2025,
    category: 'frontend',
    stack: ['Next.js', 'Three.js', 'React Three Fiber', 'Lenis', 'Framer Motion'],
    featured: true,
    liveUrl: 'https://example.com/ruya',
    coverAlt: {
      en: 'Ruya Architectural Archive 3D gallery view',
      ar: 'عرض ثلاثي الأبعاد لأرشيف رؤيا المعماري',
    },
    metrics: {
      en: 'Maintained 60fps interaction budgets with a 98 Lighthouse performance score.',
      ar: 'الحفاظ على سلاسة ٦٠ إطاراً في الثانية مع نتيجة أداء ٩٨ على Lighthouse.',
    },
    publishedAt: '2025-11-04',
    createdAt: '2025-11-04T08:00:00Z',
    updatedAt: '2025-12-02T11:00:00Z',
  },
  {
    id: 'proj-4',
    slug: 'wasl-booking-engine',
    title: {
      en: 'Wasl Studio Booking Engine',
      ar: 'محرك حجز استوديوهات وصل',
    },
    summary: {
      en: 'Full-stack scheduling, availability locking, and automated invoicing platform for independent creative studios.',
      ar: 'منصة متكاملة لجدولة المواعيد وحجز الاستوديوهات وإصدار الفواتير آلياً.',
    },
    description: {
      en: 'Implemented transactional slot reservations, timezone-safe calendar rendering, and bilingual email receipts in Next.js App Router.',
      ar: 'تنفيذ نظام حجز فوري يمنع التعارض الزمني مع دعم كامل للمناطق الزمنية وإشعارات ثنائية اللغة.',
    },
    role: {
      en: 'Full-Stack Developer',
      ar: 'مطور تطبيقات ويب متكاملة',
    },
    client: {
      en: 'Wasl Collective',
      ar: 'مجموعة وصل الإبداعية',
    },
    year: 2025,
    category: 'fullstack',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    featured: false,
    repoUrl: 'https://github.com/example/wasl',
    coverAlt: {
      en: 'Wasl Studio Booking calendar interface',
      ar: 'واجهة تقويم محرك حجز استوديوهات وصل',
    },
    metrics: {
      en: 'Processed 1,800+ studio bookings in the first quarter with zero double-bookings.',
      ar: 'معالجة أكثر من ١٨٠٠ حجز خلال الربع الأول دون أي تعارض في المواعيد.',
    },
    publishedAt: '2025-07-18',
    createdAt: '2025-07-18T14:00:00Z',
    updatedAt: '2025-08-05T16:45:00Z',
  },
];
