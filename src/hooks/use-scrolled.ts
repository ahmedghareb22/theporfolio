'use client';

import * as React from 'react';
import { LAYOUT_METRICS } from '@/lib/constants';

function subscribe(callback: () => void) {
  window.addEventListener('scroll', callback, { passive: true });
  return () => window.removeEventListener('scroll', callback);
}

function getSnapshot() {
  return window.scrollY > LAYOUT_METRICS.NAV_SCROLL_THRESHOLD_PX;
}

function getServerSnapshot() {
  return false;
}

export function useScrolled() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
