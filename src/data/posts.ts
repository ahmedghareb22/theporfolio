import type { PostRecord } from '@/types';

/**
 * PLACEHOLDER blog / notes entries (3 published + 1 draft).
 * Replace with real articles or Supabase rows in the next phase.
 * Draft entries MUST never be returned by public accessors (`getPosts`, `getPostBySlug`, etc.).
 */
export const mockPosts: PostRecord[] = [
  {
    id: 'post-webgl-hero',
    slug: 'how-i-built-a-webgl-particle-hero',
    title: {
      en: 'How I built a WebGL particle hero',
      ar: 'كيف بنيت واجهة رئيسية بالجسيمات عبر WebGL',
    },
    excerpt: {
      en: 'Placeholder: Lessons from morphing tens of thousands of GPU points cleanly across scroll scenes without dropping frames.',
      ar: 'نص تجريبي: دروس عملية في تحريك آلاف الجسيمات على البطاقة الرسومية بسلاسة عبر مشاهد التمرير دون هبوط الإطارات.',
    },
    body: {
      en: `Placeholder article body. Building a scroll-driven particle hero is less about flashy shaders and more about predictable math, clean buffers, and keeping React out of the animation loop.

## Designing predictable morph targets

Every scene writes into a pre-allocated \`Float32Array\` sized once on mount. By sampling shapes deterministically with a seeded PRNG and shuffling point triplets, lowering the draw range on mobile thins every shape evenly instead of slicing off parts of the geometry.

- Keep position buffers flat and fixed-size so zero garbage collection happens on scroll.
- Separate scene geometry generation from the Three.js runtime controller.
- Drive transitions from a single scroll progress value synced with Lenis and ScrollTrigger.

\`\`\`ts
const pos = new Float32Array(count * 3);
for (let i = 0; i < count; i += 1) {
  pos[i * 3] = targetX[i] ?? 0;
  pos[i * 3 + 1] = targetY[i] ?? 0;
  pos[i * 3 + 2] = targetZ[i] ?? 0;
}
\`\`\`

Adaptive DPR scaling and a static SVG fallback ensure visitors on low-power devices or with reduced motion enabled still experience a sharp, accessible hero.`,
      ar: `مقال تجريبي. بناء واجهة رئيسية تعتمد على الجسيمات المرتبطة بالتمرير يعتمد بالأساس على الرياضيات الدقيقة وإدارة الذاكرة بوضوح، وإبقاء React خارج حلقة الإطارات.

## تصميم أهداف تحوّل قابلة للتنبؤ

يكتب كل مشهد إحداثياته داخل مصفوفة \`Float32Array\` مخصصة مرة واحدة عند التحميل. وعبر توزيع النقاط بشكل عشوائي ثابت البذرة، يؤدي تقليل عدد النقاط على الهواتف إلى تخفيف الكثافة بالتساوي دون قص أجزاء من الشكل.

- حافظ على حجم مصفوفات المواضع ثابتاً لتجنب استهلاك الذاكرة أثناء التمرير.
- افصل توليد أشكال المشاهد عن متحكم Three.js المسؤول عن العرض.
- وجّه الانتقالات من قيمة تقدّم تمرير واحدة متزامنة مع Lenis وScrollTrigger.

\`\`\`ts
const pos = new Float32Array(count * 3);
for (let i = 0; i < count; i += 1) {
  pos[i * 3] = targetX[i] ?? 0;
  pos[i * 3 + 1] = targetY[i] ?? 0;
  pos[i * 3 + 2] = targetZ[i] ?? 0;
}
\`\`\`

كما يضمن تقليل الدقة تلقائياً عند انخفاض الإطارات ووجود بديل SVG ثابت تجربة سريعة ومتاحة للجميع.`,
    },
    tags: ['Three.js', 'WebGL', 'Performance'],
    publishedAt: '2026-11-18',
    updatedAt: '2026-11-20',
    status: 'published',
    cover: {
      kind: 'placeholder',
      seed: 'note-webgl-particle-hero',
      from: '#0f160c',
      to: '#2e4418',
      pattern: 'dots',
    },
  },
  {
    id: 'post-nextjs-supabase',
    slug: 'nextjs-supabase-lessons-from-small-projects',
    title: {
      en: 'Next.js + Supabase: lessons from small projects',
      ar: 'Next.js مع Supabase: دروس من المشاريع الصغيرة',
    },
    excerpt: {
      en: 'Placeholder: Keeping data access behind typed server functions and strict Zod validation makes swapping backends painless.',
      ar: 'نص تجريبي: إبقاء الوصول إلى البيانات خلف دوال خادم موثقة وتحقق Zod صارم يجعل استبدال طبقة التخزين سهلاً وآمناً.',
    },
    body: {
      en: `Placeholder article body. Even small side projects benefit from drawing a clean boundary between UI components and data storage from day one.

## Isolate reads and validate at the edge

Instead of querying tables directly inside components, route every read through an async helper in \`src/lib/data.ts\` and validate records with Zod before rendering. That guarantees bad URLs, missing dates, or draft entries fail early instead of reaching users.

- Enforce Row Level Security policies on every table before exposing any public key.
- Accept only \`https://\` URLs for user-provided links and remote media.
- Keep admin credentials and service-role keys strictly on the server.

\`\`\`ts
export async function getPublishedRows() {
  const rows = await fetchRows();
  return validateRows(rows).filter((row) => row.status === 'published');
}
\`\`\`

When your app grows from mock data to Supabase, the UI tree stays untouched and your security guarantees remain consistent.`,
      ar: `مقال تجريبي. حتى المشاريع الصغيرة تستفيد كثيراً من وضع فاصل واضح بين مكونات الواجهة وطبقة تخزين البيانات منذ اليوم الأول.

## عزل القراءة والتحقق الصارم

بدلاً من الاستعلام المباشر داخل المكونات، مرّر كل عملية قراءة عبر دالة غير متزامنة داخل \`src/lib/data.ts\` وتحقق من صحة البيانات باستخدام Zod قبل عرضها، حتى لا تصل أي روابط غير آمنة أو مسودات إلى المستخدمين.

- فعّل سياسات أمان الصفوف (RLS) على كل جدول قبل استخدام أي مفتاح عام.
- اسمح بروابط \`https://\` فقط للروابط والمحتوى المرئي الخارجي.
- احتفظ بمفاتيح الإدارة والخدمة على الخادم فقط.

\`\`\`ts
export async function getPublishedRows() {
  const rows = await fetchRows();
  return validateRows(rows).filter((row) => row.status === 'published');
}
\`\`\`

عند الانتقال من البيانات التجريبية إلى Supabase تبقى مكونات الواجهة كما هي دون الحاجة لإعادة كتابتها.`,
    },
    tags: ['Next.js', 'Supabase', 'TypeScript'],
    publishedAt: '2026-10-04',
    updatedAt: '2026-10-06',
    status: 'published',
    cover: {
      kind: 'placeholder',
      seed: 'note-nextjs-supabase',
      from: '#121814',
      to: '#1f3f33',
      pattern: 'grid',
    },
  },
  {
    id: 'post-reduced-motion',
    slug: 'accessible-animation-respecting-reduced-motion',
    title: {
      en: 'Accessible animation: respecting reduced motion',
      ar: 'التحريك المتاح: احترام تفضيل تقليل الحركة',
    },
    excerpt: {
      en: 'Placeholder: Subscribing live to prefers-reduced-motion lets users opt out instantly without reloading the page.',
      ar: 'نص تجريبي: الاشتراك المباشر في prefers-reduced-motion يتيح للمستخدم إيقاف الحركة فوراً دون إعادة تحميل الصفحة.',
    },
    body: {
      en: `Placeholder article body. Motion should guide attention and express craft, never cause discomfort or trap content behind invisible animations.

## Subscribe live with useSyncExternalStore

Checking \`window.matchMedia\` once on mount misses users who toggle reduced motion while your site is open. Wrapping the media query inside \`useSyncExternalStore\` keeps React components, Lenis, and GSAP timelines synchronized immediately.

- Reveal final states (opacity \`1\`, transform \`none\`) immediately when reduced motion is active.
- Disable autoplay carousels, parallax offsets, and infinite pulsing rings.
- Revert every \`gsap.context()\` on unmount so React Strict Mode stays leak-free.

\`\`\`ts
const query = '(prefers-reduced-motion: reduce)';
const matches = window.matchMedia(query).matches;
\`\`\`

Treating accessibility as part of your motion architecture makes every interaction cleaner and easier to maintain.`,
      ar: `مقال تجريبي. يجب أن توجّه الحركة انتباه المستخدم وتضيف طابعاً سلساً للواجهة، وألا تتسبب أبداً في إزعاج أو إخفاء المحتوى خلف تأثيرات غير مرئية.

## الاشتراك الحي عبر useSyncExternalStore

فحص \`window.matchMedia\` مرة واحدة عند التحميل لا يرصد تغيير المستخدم للإعداد أثناء التصفح. تغليف الاستعلام داخل \`useSyncExternalStore\` يُبقي مكونات React وLenis وGSAP متزامنة فوراً.

- اعرض الحالة النهائية مباشرة (\`opacity: 1\` دون إزاحة) عند تفعيل تقليل الحركة.
- أوقف التشغيل التلقائي للشرائح وتأثيرات Parallax والنبض المستمر.
- أعد ضبط كل \`gsap.context()\` عند تفكيك المكون لتجنب تسرب الذاكرة.

\`\`\`ts
const query = '(prefers-reduced-motion: reduce)';
const matches = window.matchMedia(query).matches;
\`\`\`

اعتبار إمكانية الوصول جزءاً أساسياً من هندسة الحركة يجعل التجربة أنظف وأكثر موثوقية.`,
    },
    tags: ['Accessibility', 'GSAP', 'Motion'],
    publishedAt: '2026-08-22',
    status: 'published',
    cover: {
      kind: 'placeholder',
      seed: 'note-reduced-motion',
      from: '#161614',
      to: '#35382c',
      pattern: 'waves',
    },
  },
  {
    id: 'post-draft-internal',
    slug: 'internal-draft-must-never-publish',
    title: {
      en: 'Draft: Internal architecture note',
      ar: 'مسودة: ملاحظة داخلية',
    },
    excerpt: {
      en: 'Placeholder draft entry that must never appear in getPosts, feeds, or sitemap.',
      ar: 'مسودة تجريبية يجب ألا تظهر أبداً في الصفحات العامة أو خلاصات RSS.',
    },
    body: {
      en: `Placeholder draft content awaiting editing.

## Draft section

- Never returned publicly.

\`\`\`ts
export const draft = true;
\`\`\``,
      ar: `محتوى مسودة قيد الإعداد.

## قسم المسودة

- لا يُعرض أبداً للعامة.

\`\`\`ts
export const draft = true;
\`\`\``,
    },
    tags: ['DraftOnly'],
    publishedAt: '2026-12-19',
    status: 'draft',
    cover: {
      kind: 'placeholder',
      seed: 'note-draft-internal',
      from: '#1c1d1a',
      to: '#2b2d27',
      pattern: 'lines',
    },
  },
];
