import Image from 'next/image';
import { Children, isValidElement, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { slugifyHeading } from '@/lib/blog-utils';
import { cn } from '@/lib/utils';
import { CopyCodeButton } from './CopyCodeButton';
import {
  ALLOWED_MARKDOWN_ELEMENTS,
  isAllowedMarkdownImageSrc,
  safeMarkdownUrlTransform,
} from './markdown-helpers';
import type { Locale } from '@/types';

function extractText(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') {
        return String(child);
      }
      if (isValidElement<{ children?: ReactNode }>(child)) {
        return extractText(child.props.children);
      }
      return '';
    })
    .join('');
}

interface MarkdownBodyProps {
  content: string;
  locale: Locale;
  copyCodeLabel: string;
  copiedCodeLabel: string;
}

export function MarkdownBody({
  content,
  locale,
  copyCodeLabel,
  copiedCodeLabel,
}: MarkdownBodyProps) {
  const isRtl = locale === 'ar';

  const components: Components = {
    h2: ({ children }) => (
      <h2
        id={slugifyHeading(extractText(children))}
        className={cn(
          'mt-12 mb-4 scroll-mt-24 font-[family-name:var(--font-active-display)] font-bold text-[var(--text-primary)]',
          isRtl
            ? 'text-2xl leading-[1.35] tracking-normal sm:text-3xl'
            : 'text-2xl leading-[1.2] tracking-[-0.02em] sm:text-3xl'
        )}
      >
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3
        id={slugifyHeading(extractText(children))}
        className="mt-8 mb-3 scroll-mt-24 font-[family-name:var(--font-active-display)] text-xl font-semibold text-[var(--text-primary)]"
      >
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="mt-6 mb-2 font-[family-name:var(--font-active-display)] text-lg font-semibold text-[var(--text-primary)]">
        {children}
      </h4>
    ),
    p: ({ children }) => (
      <p
        className={cn(
          'my-5 text-[var(--text-secondary)]',
          isRtl ? 'text-[1.0625rem] leading-[1.95]' : 'text-base leading-[1.78]'
        )}
      >
        {children}
      </p>
    ),
    a: ({ href, children }) => {
      const safeHref = href ? safeMarkdownUrlTransform(href) : '';
      if (!safeHref) return <span>{children}</span>;
      const isExternal = /^https?:\/\//i.test(safeHref);
      return (
        <a
          href={safeHref}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer nofollow' : undefined}
          className="font-medium text-[var(--accent-text)] underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
        >
          {children}
        </a>
      );
    },
    ul: ({ children }) => (
      <ul className="my-5 list-disc space-y-2.5 ps-6 text-[var(--text-secondary)]">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="my-5 list-decimal space-y-2.5 ps-6 text-[var(--text-secondary)]">
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className={cn(isRtl ? 'leading-[1.85]' : 'leading-[1.7]')}>{children}</li>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-6 border-s-2 border-[var(--accent)] ps-5 text-[var(--text-secondary)] italic">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="my-10 border-[var(--border-hairline)]" />,
    table: ({ children }) => (
      <div className="my-7 overflow-x-auto rounded-lg border border-[var(--border-hairline)]">
        <table className="w-full border-collapse text-start text-sm">{children}</table>
      </div>
    ),
    th: ({ children }) => (
      <th className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 font-semibold text-[var(--text-primary)]">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="border-b border-[var(--border-hairline)] px-4 py-2.5 text-[var(--text-secondary)]">
        {children}
      </td>
    ),
    code: ({ className, children }) => {
      if (className?.includes('language-')) {
        return <code className={cn('font-mono text-sm', className)}>{children}</code>;
      }
      return (
        <code
          dir="ltr"
          className="inline-block rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 font-mono text-[0.875em] text-[var(--text-primary)]"
        >
          {children}
        </code>
      );
    },
    pre: ({ children }) => {
      const rawCode = extractText(children).replace(/\n$/, '');
      const langClass = isValidElement<{ className?: string }>(children)
        ? children.props.className ?? ''
        : '';
      const language = /language-([a-z0-9_-]+)/i.exec(langClass)?.[1] ?? 'code';
      return (
        <div
          dir="ltr"
          className="my-7 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[#0f110e] text-left"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
            <span className="font-mono text-[11px] font-medium tracking-wider text-neutral-400 uppercase">
              {language}
            </span>
            <CopyCodeButton
              code={rawCode}
              copyLabel={copyCodeLabel}
              copiedLabel={copiedCodeLabel}
            />
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.7] text-[#e7e9e4]">
            {children}
          </pre>
        </div>
      );
    },
    img: ({ src, alt }) => {
      if (typeof src !== 'string' || !isAllowedMarkdownImageSrc(src)) return null;
      return (
        <span className="my-7 block overflow-hidden rounded-xl border border-[var(--border-hairline)]">
          <Image
            src={src}
            alt={alt ?? ''}
            width={800}
            height={450}
            sizes="(max-width: 768px) 100vw, 720px"
            referrerPolicy="no-referrer"
            className="h-auto w-full object-cover"
          />
        </span>
      );
    },
  };

  return (
    <div className="max-w-[70ch] text-start">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        allowedElements={[...ALLOWED_MARKDOWN_ELEMENTS]}
        urlTransform={safeMarkdownUrlTransform}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
