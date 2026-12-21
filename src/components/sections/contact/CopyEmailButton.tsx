'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CONTACT_CONFIG } from './contact.config';

interface CopyEmailButtonProps {
  email: string;
  copyLabel: string;
  copiedLabel: string;
  failedLabel: string;
}

export function CopyEmailButton({
  email,
  copyLabel,
  copiedLabel,
  failedLabel,
}: CopyEmailButtonProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    let success = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = email;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        success = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        success = false;
      }
    }

    setState(success ? 'copied' : 'failed');
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setState('idle');
    }, CONTACT_CONFIG.copyResetMs);
  };

  return (
    <div className="inline-flex items-center gap-3">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copyLabel}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
      >
        {state === 'copied' ? (
          <Check className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{state === 'copied' ? copiedLabel : copyLabel}</span>
      </button>

      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {state === 'copied' ? copiedLabel : state === 'failed' ? failedLabel : ''}
      </span>
    </div>
  );
}
