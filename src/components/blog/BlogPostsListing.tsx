'use client';

import { useState } from 'react';
import { NOTES_CONFIG } from '@/components/sections/notes/notes.config';
import { NotesList } from '@/components/sections/notes/NotesList';
import type { Locale, Post } from '@/types';

interface BlogPostsListingProps {
  posts: Post[];
  locale: Locale;
  minReadTemplate: string;
  readLabel: string;
  loadMoreLabel: string;
  showingTemplate: string;
}

export function BlogPostsListing({
  posts,
  locale,
  minReadTemplate,
  readLabel,
  loadMoreLabel,
  showingTemplate,
}: BlogPostsListingProps) {
  const [visibleCount, setVisibleCount] = useState<number>(NOTES_CONFIG.postsPerPage);
  const needsPagination = posts.length > NOTES_CONFIG.postsPerPage;
  const visiblePosts = needsPagination ? posts.slice(0, visibleCount) : posts;
  const hasMore = needsPagination && visibleCount < posts.length;

  return (
    <div>
      <NotesList
        posts={visiblePosts}
        locale={locale}
        minReadTemplate={minReadTemplate}
        readLabel={readLabel}
      />

      {needsPagination && (
        <div className="mt-10 flex flex-col items-center gap-3">
          <p className="text-xs text-[var(--text-muted)] tabular-nums">
            {showingTemplate
              .replace('{shown}', String(visiblePosts.length))
              .replace('{total}', String(posts.length))}
          </p>
          {hasMore && (
            <button
              type="button"
              onClick={() =>
                setVisibleCount((prev) =>
                  Math.min(prev + NOTES_CONFIG.postsPerPage, posts.length)
                )
              }
              className="rounded-full border border-[var(--border-strong)] px-6 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]"
            >
              {loadMoreLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
