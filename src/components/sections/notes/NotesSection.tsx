import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ROUTES, SECTION_IDS } from '@/lib/constants';
import { getPosts } from '@/lib/data';
import { NOTES_CONFIG } from './notes.config';
import { NotesList } from './NotesList';
import type { Locale } from '@/types';

interface NotesSectionProps {
  locale: Locale;
}

export async function NotesSection({ locale }: NotesSectionProps) {
  const [t, allPosts] = await Promise.all([
    getTranslations({ locale, namespace: 'notes' }),
    getPosts(),
  ]);

  const latestPosts = allPosts.slice(0, NOTES_CONFIG.homeLimit);
  if (latestPosts.length === 0) return null;

  const DirectionalArrow = locale === 'ar' ? ArrowLeft : ArrowRight;
  const rawMinRead = t.raw('minRead');
  const minReadTemplate =
    typeof rawMinRead === 'string' ? rawMinRead : '{minutes} min read';

  return (
    <section
      id={SECTION_IDS.NOTES}
      data-landing-section=""
      aria-labelledby="notes-section-heading"
      className="section-space relative border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
    >
      <div className="container-shell stage-scrim rounded-2xl">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[var(--accent-text)] uppercase">
              {t('eyebrow')}
            </p>
            <h2
              id="notes-section-heading"
              className="type-h1 mt-3 text-[var(--text-primary)]"
            >
              {t('heading')}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {t('intro')}
          </p>
        </div>

        <NotesList
          posts={latestPosts}
          locale={locale}
          minReadTemplate={minReadTemplate}
          readLabel={t('readNote')}
        />

        <div className="mt-10 flex justify-end">
          <Link
            href={ROUTES.BLOG}
            className="group inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]"
          >
            <span>{t('allNotes')}</span>
            <DirectionalArrow
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
