'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { THEME_CONFIG } from '@/lib/constants';
import type { ReactNode } from 'react';

interface ThemeProviderProps {
  children: ReactNode;
  nonce?: string;
}

export function ThemeProvider({ children, nonce }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute={THEME_CONFIG.ATTRIBUTE}
      defaultTheme={THEME_CONFIG.DEFAULT_THEME}
      enableSystem={false}
      disableTransitionOnChange
      nonce={nonce}
    >
      {children}
    </NextThemesProvider>
  );
}
