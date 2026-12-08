'use client';

export interface GlobalErrorNotice {
  message: string;
  requestId?: string;
}

const EVENT_NAME = 'car-rental:global-error';

export function reportGlobalError(notice: GlobalErrorNotice): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<GlobalErrorNotice>(EVENT_NAME, { detail: notice }));
}

export function subscribeToGlobalErrors(listener: (notice: GlobalErrorNotice) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => listener((event as CustomEvent<GlobalErrorNotice>).detail);
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}
