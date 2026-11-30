import { useSyncExternalStore } from 'react';

/** Minimal hash router: #/games/bubbles → ['games', 'bubbles'] */
const subscribe = (l: () => void) => {
  window.addEventListener('hashchange', l);
  return () => window.removeEventListener('hashchange', l);
};
const getHash = () => window.location.hash.replace(/^#\/?/, '');

export function useRoute(): string[] {
  const h = useSyncExternalStore(subscribe, getHash);
  return h.split('/').filter(Boolean).map(decodeURIComponent);
}

export function navigate(path: string) {
  window.location.hash = '/' + path.replace(/^\//, '');
}
export function goBack(fallback = '') {
  if (window.history.length > 1) window.history.back();
  else navigate(fallback);
}
