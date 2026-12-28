import type { AboutContent } from '@/types';

/**
 * PLACEHOLDER About section content.
 * Replace headline, bio paragraphs, and photo (swap placeholder for remote https URL)
 * once real content is ready. Stats are derived at runtime in `src/lib/data.ts`.
 */
export const mockAboutContent: AboutContent = {
  headline: {
    en: 'Crafting expressive, fast, and accessible interfaces for the modern web.',
    ar: 'أبني واجهات ويب معبّرة وسريعة وسهلة الوصول لتجارب رقمية متقنة.',
  },
  paragraphs: [
    {
      en: 'Placeholder: I am a frontend developer focused on turning product ideas into responsive, resilient web interfaces with clean motion and thoughtful typography. I care equally about visual craft, accessibility, and maintainable engineering.',
      ar: 'نص تجريبي: أنا مطور واجهات أمامية أركّز على تحويل أفكار المنتجات إلى واجهات ويب متجاوبة ومتينة بحركة سلسة وطباعة مدروسة. أهتم بنفس القدر بجودة التصميم وسهولة الوصول ونظافة البنية الهندسية.',
    },
    {
      en: 'Placeholder: Beyond the browser, I also build full-stack workflows using Supabase, Firebase, and Prisma—connecting typed data layers and secure APIs directly to the user experience.',
      ar: 'نص تجريبي: وخارج حدود المتصفح، أعمل أيضاً على بناء مسارات متكاملة باستخدام Supabase وFirebase وPrisma لربط طبقات البيانات الموثوقة وواجهات البرمجة الآمنة مباشرة بتجربة المستخدم.',
    },
  ],
  photo: {
    kind: 'placeholder',
    seed: 'about-portrait-placeholder',
    from: '#141911',
    to: '#2c3d19',
    pattern: 'grid',
  },
  portrait: {
    kind: 'procedural',
  },
  extraSkills: [
    'Firebase',
    'Node.js',
    'Prisma',
    'Framer Motion',
    'Lenis',
    'Bootstrap',
    'Redux',
  ],
  currentlyFocus: {
    en: 'Placeholder: Exploring WebGL particle storytelling, bilingual RTL design systems, and full-stack Next.js architecture.',
    ar: 'نص تجريبي: استكشاف السرد البصري عبر WebGL، وأنظمة التصميم ثنائية اللغة، وهيكلة تطبيقات Next.js المتكاملة.',
  },
};
