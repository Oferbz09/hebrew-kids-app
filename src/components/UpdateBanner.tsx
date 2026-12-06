import { useEffect, useState } from 'react';

/**
 * When a new service-worker version is waiting, show a refresh prompt
 * and auto-reload so a stale cached build (old letter tabs, etc.) does not linger.
 */
export function UpdateBanner() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
    let reload = false;
    const onController = () => {
      if (reload) location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onController);

    const arm = (worker: ServiceWorker | null | undefined) => {
      if (!worker) return;
      setReady(true);
      worker.postMessage({ type: 'SKIP_WAITING' });
      reload = true;
    };

    const wire = (reg: ServiceWorkerRegistration) => {
      if (reg.waiting) arm(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) arm(w);
        });
      });
      const tick = () => void reg.update().catch(() => undefined);
      const id = window.setInterval(tick, 60_000);
      window.addEventListener('focus', tick);
      return () => {
        window.clearInterval(id);
        window.removeEventListener('focus', tick);
      };
    };

    let unsub = () => undefined as void;
    void navigator.serviceWorker.getRegistration().then((reg) => {
      if (reg) unsub = wire(reg) ?? (() => undefined);
    });

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onController);
      unsub();
    };
  }, []);

  if (!ready) return null;
  return (
    <button
      type="button"
      className="update-banner"
      data-testid="update-banner"
      onClick={() => location.reload()}
    >
      <span className="nikud">גִּרְסָה חֲדָשָׁה – רַעֲנוּן</span>
    </button>
  );
}
