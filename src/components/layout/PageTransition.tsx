'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { usePathname } from '@/i18n/navigation';
import { MOTION_CONFIG } from '@/lib/constants';
import type { ReactNode } from 'react';

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: MOTION_CONFIG.PAGE_TRANSITION_OFFSET_Y }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: MOTION_CONFIG.PAGE_TRANSITION_EXIT_Y }}
        transition={{
          duration: MOTION_CONFIG.PAGE_TRANSITION_DURATION_S,
          ease: MOTION_CONFIG.PAGE_TRANSITION_EASE,
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
