import { useLayoutEffect, useRef, type ReactNode } from 'react';

/**
 * One-line text that never wraps: if the word is wider than its tile, the font shrinks to fit.
 * Used for word tiles and big words (e.g. אֲבַטִּיחַ at 360px).
 */
export function FitText({ children, className = '', min = 16, 'data-testid': testId }: { children: ReactNode; className?: string; min?: number; 'data-testid'?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    const fit = () => {
      el.style.fontSize = '';
      const cs = getComputedStyle(parent);
      const avail = parent.clientWidth - parseFloat(cs.paddingLeft || '0') - parseFloat(cs.paddingRight || '0');
      const need = el.scrollWidth;
      if (avail > 0 && need > avail) {
        const base = parseFloat(getComputedStyle(el).fontSize);
        el.style.fontSize = `${Math.max(min, Math.floor((base * avail) / need) - 1)}px`;
      }
    };
    fit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(parent);
    void document.fonts?.ready.then(fit);
    return () => ro?.disconnect();
  }, [children, min]);
  return (
    <span ref={ref} className={`fit-text ${className}`} data-testid={testId}>
      {children}
    </span>
  );
}
