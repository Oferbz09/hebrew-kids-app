import type { ReactNode } from 'react';
import { ArrowIcon } from './ArrowIcon';
import { goBack, navigate } from '../lib/router';
import { useAppState } from '../state/store';
import { sfx } from '../audio/sfx';

export function TopBar({ title, back = '', right }: { title?: ReactNode; back?: string; right?: ReactNode }) {
  const { progress } = useAppState();
  return (
    <header className="topbar">
      <div className="topbar-side topbar-back">
        <button
          className="icon-btn"
          aria-label="חזרה"
          data-testid="topbar-back"
          onClick={() => {
            sfx.tap();
            if (back === '__history') goBack();
            else navigate(back);
          }}
        >
          <ArrowIcon />
        </button>
      </div>
      <div className="topbar-title">{title}</div>
      <div className="topbar-side topbar-actions">
        {right}
        <button className="star-pill" onClick={() => navigate('rewards')} aria-label="כוכבים">
          ⭐ <span data-testid="star-count">{progress.stars}</span>
        </button>
      </div>
    </header>
  );
}
