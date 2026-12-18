import Link from 'next/link';

export default function RootNotFound() {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-dvh flex-col items-center justify-center bg-[var(--bg-canvas)] px-6 text-center text-[var(--text-primary)]">
        <p className="text-sm font-semibold text-[var(--accent-text)] tabular-nums">
          404
        </p>
        <h1 className="type-h1 mt-3">Page not found</h1>
        <p className="mt-4 max-w-md text-sm text-[var(--text-secondary)]">
          The page you requested does not exist or has been moved.
        </p>
        <Link
          href="/en"
          className="mt-8 inline-flex h-11 items-center rounded-md bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          Return home
        </Link>
      </body>
    </html>
  );
}
