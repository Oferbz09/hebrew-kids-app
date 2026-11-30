import type { ReactNode } from 'react';
import { goBack, navigate } from '../lib/router';
import { useAppState } from '../state/store';
import { sfx } from '../audio/sfx';

export function TopBar({ title, back = '', right }: { title?: ReactNode; back?: string; right?: ReactNode }) {
  const { progress } = useAppState();
  return (
    <header className="topbar">
      <button
        className="icon-btn"
        aria-label="חזרה"
        onClick={() => {
          sfx.tap();
          if (back === '__history') goBack();
          else navigate(back);
        }}
      >
        ➜
      </button>
      <div className="topbar-title">{title}</div>
      {right}
      <button className="star-pill" onClick={() => navigate('rewards')} aria-label="כוכבים">
        ⭐ <span data-testid="star-count">{progress.stars}</span>
      </button>
    </header>
  );
}
