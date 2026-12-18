import type { Skill } from '@/types';

export const mockSkills: Skill[] = [
  // Frontend (3)
  {
    id: 'skill-1',
    name: 'TypeScript',
    category: 'frontend',
    proficiency: 5,
    yearsOfExperience: 3,
    order: 1,
  },
  {
    id: 'skill-2',
    name: 'React & Next.js',
    category: 'frontend',
    proficiency: 5,
    yearsOfExperience: 3,
    order: 2,
  },
  {
    id: 'skill-3',
    name: 'Tailwind CSS',
    category: 'frontend',
    proficiency: 5,
    yearsOfExperience: 3,
    order: 3,
  },

  // Backend (3)
  {
    id: 'skill-4',
    name: 'Node.js & REST APIs',
    category: 'backend',
    proficiency: 4,
    yearsOfExperience: 2,
    order: 4,
  },
  {
    id: 'skill-5',
    name: 'PostgreSQL & Supabase',
    category: 'backend',
    proficiency: 4,
    yearsOfExperience: 2,
    order: 5,
  },
  {
    id: 'skill-6',
    name: 'Server Actions & Auth',
    category: 'backend',
    proficiency: 4,
    yearsOfExperience: 2,
    order: 6,
  },

  // Architecture (3)
  {
    id: 'skill-7',
    name: 'Bilingual RTL/LTR Systems',
    category: 'architecture',
    proficiency: 5,
    yearsOfExperience: 3,
    order: 7,
  },
  {
    id: 'skill-8',
    name: 'Design Systems & Tokens',
    category: 'architecture',
    proficiency: 5,
    yearsOfExperience: 2,
    order: 8,
  },
  {
    id: 'skill-9',
    name: 'Web Accessibility (WCAG)',
    category: 'architecture',
    proficiency: 4,
    yearsOfExperience: 2,
    order: 9,
  },

  // Tooling (3)
  {
    id: 'skill-10',
    name: 'GSAP & Framer Motion',
    category: 'tooling',
    proficiency: 4,
    yearsOfExperience: 2,
    order: 10,
  },
  {
    id: 'skill-11',
    name: 'Three.js / R3F',
    category: 'tooling',
    proficiency: 3,
    yearsOfExperience: 1,
    order: 11,
  },
  {
    id: 'skill-12',
    name: 'Git, CI/CD & Vercel',
    category: 'tooling',
    proficiency: 4,
    yearsOfExperience: 3,
    order: 12,
  },
];
