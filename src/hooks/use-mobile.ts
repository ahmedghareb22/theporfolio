'use client';

import * as React from 'react';
import { LAYOUT_METRICS } from '@/lib/constants';

function subscribe(callback: () => void) {
  const mql = window.matchMedia(
    `(max-width: ${LAYOUT_METRICS.MOBILE_BREAKPOINT_PX - 1}px)`
  );
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getSnapshot() {
  return window.innerWidth < LAYOUT_METRICS.MOBILE_BREAKPOINT_PX;
}

function getServerSnapshot() {
  return false;
}

export function useIsMobile() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
