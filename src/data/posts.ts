import type { Post } from '@/types';

export const mockPosts: Post[] = [
  {
    id: 'post-1',
    slug: 'architecting-true-bilingual-rtl-apps-in-nextjs',
    title: {
      en: 'Architecting True Bilingual RTL/LTR Apps in Next.js App Router',
      ar: 'هندسة تطبيقات ويب ثنائية اللغة (RTL/LTR) باحترافية في Next.js',
    },
    excerpt: {
      en: 'Practical patterns for locale-prefixed routing, automatic script font switching, CSS logical properties, and smooth scroll compatibility.',
      ar: 'أنماط عملية لتوجيه المسارات حسب اللغة، تبديل الخطوط تلقائياً، استخدام الخصائص المنطقية في CSS، وتوافق التمرير السلس.',
    },
    content: {
      en: 'Building a bilingual English and Arabic web application goes far beyond translating strings. True parity starts at the routing layer with deterministic locale segments, paired with dir="rtl" and lang="ar" attributes synchronized directly on the root HTML element. From there, replacing directional utilities with logical properties (margin-inline, padding-inline, inset-inline) eliminates entire classes of layout bugs.',
      ar: 'بناء تطبيق ويب ثنائي اللغة باللغتين العربية والإنجليزية يتجاوز مجرد ترجمة النصوص. التكافؤ الحقيقي يبدأ من طبقة التوجيه عبر مسارات واضحة لكل لغة، مع مزامنة سمات dir="rtl" وlang="ar" على عنصر HTML الجذري، والاعتماد على الخصائص المنطقية في CSS لتجنب أخطاء المحاذاة.',
    },
    category: {
      en: 'Architecture',
      ar: 'هندسة البرمجيات',
    },
    tags: ['Next.js', 'next-intl', 'RTL', 'CSS'],
    readingTimeMinutes: 6,
    published: true,
    publishedAt: '2026-09-12',
    updatedAt: '2026-09-15',
  },
  {
    id: 'post-2',
    slug: 'motion-budgets-that-respect-accessibility-and-fps',
    title: {
      en: 'Motion Budgets That Respect Accessibility and 60fps',
      ar: 'ميزانية الحركة في الواجهات: توازن الأداء وإمكانية الوصول',
    },
    excerpt: {
      en: 'How to pair Lenis, GSAP, and Framer Motion cleanly in React without hydrating heavy animation bundles or breaking reduced-motion preferences.',
      ar: 'كيف تجمع بين Lenis وGSAP وFramer Motion في React دون إثقال الحزمة البرمجية أو تجاهل تفضيلات تقليل الحركة.',
    },
    content: {
      en: 'Great motion should clarify spatial hierarchy rather than delay user intent. By limiting scroll-linked animations to compositor-only transforms and opacity, guarding Lenis and custom cursors behind prefers-reduced-motion checks, and isolating WebGL canvases behind dynamic imports, teams can deliver rich tactile polish without sacrificing responsiveness.',
      ar: 'الحركة الجيدة توضح التسلسل البصري ولا تعيق المستخدم عن هدفه. عبر قصر التحريك على خصائص التركيب البصري (transform وopacity) والتحقق من تفضيل تقليل الحركة في النظام، يمكن تحقيق تجربة سلسة تحافظ على ٦٠ إطاراً في الثانية.',
    },
    category: {
      en: 'Performance',
      ar: 'الأداء وتجربة المستخدم',
    },
    tags: ['Performance', 'GSAP', 'Lenis', 'Accessibility'],
    readingTimeMinutes: 5,
    published: true,
    publishedAt: '2026-07-28',
    updatedAt: '2026-07-28',
  },
];
