import { useSyncExternalStore } from 'react';

/** Minimal hash router: #/games/bubbles → ['games', 'bubbles'] */
const subscribe = (l: () => void) => {
  window.addEventListener('hashchange', l);
  return () => window.removeEventListener('hashchange', l);
};
const getHash = () => window.location.hash.replace(/^#\/?/, '');

/** Previous hash path, captured by navigate() (empty if the hash was set some other way). */
let previousPath = '';

export function useRoute(): string[] {
  const h = useSyncExternalStore(subscribe, getHash);
  return h.split('/').filter(Boolean).map(decodeURIComponent);
}

export function peekPrevious(): string {
  return previousPath;
}

export function navigate(path: string) {
  previousPath = getHash();
  window.location.hash = '/' + path.replace(/^\//, '');
}
export function goBack(fallback = '') {
  if (window.history.length > 1) window.history.back();
  else navigate(fallback);
}
