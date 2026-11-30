import { useEffect, useRef, useState } from 'react';
import { Mascot } from '../components/Mascot';
import { navigate } from '../lib/router';
import { useAppState } from '../state/store';
import { PHRASES } from '../data/phrases';
import { pick } from '../lib/hebrew';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { APP_TITLE } from '../config';
import { NikudChips } from '../components/NikudChips';

const TILES = [
  { to: 'letters', icon: 'אב', label: 'אוֹתִיּוֹת', color: '#ff8fab' },
  { to: 'nikud', icon: '🎵', label: 'צְלִילִים וְנִקּוּד', color: '#ffc75f' },
  { to: 'stories', icon: '📖', label: 'סִפּוּרִים', color: '#8fd3fe' },
  { to: 'games', icon: '🎮', label: 'מִשְׂחָקִים', color: '#b9fbc0' },
  { to: 'map', icon: '🗺️', label: 'הַמַּפָּה שֶׁלִּי', color: '#cdb4db' },
  { to: 'rewards', icon: '🏆', label: 'פְּרָסִים', color: '#ffd6a5' },
];

export function Home() {
  const { progress, settings } = useAppState();
  const [msg, setMsg] = useState(PHRASES.greet[0]);
  const [mood, setMood] = useState<'wave' | 'happy'>('wave');
  const [k, setK] = useState(0);
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const talk = (t: string, m: 'wave' | 'happy' = 'happy') => {
    setMsg(t);
    setMood(m);
    setK((x) => x + 1);
    if (settings.owlSpeaks) void speak(t);
  };

  useEffect(() => {
    const t = setTimeout(() => talk(pick(PHRASES.homeHint), 'happy'), 4500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="screen home">
      <div className="home-top">
        <h1 className="app-title nikud">{APP_TITLE}</h1>
        <button className="star-pill big" onClick={() => navigate('rewards')}>
          ⭐ <span data-testid="star-count">{progress.stars}</span>
        </button>
      </div>
      <div className="home-hero">
        <Mascot
          mood={mood}
          text={msg}
          animKey={k}
          size={230}
          bubbleSide="top"
          onClick={() => talk(pick([...PHRASES.greet, ...PHRASES.success]), 'wave')}
        />
      </div>
      <nav className="tile-grid">
        {TILES.map((t, i) => (
          <button
            key={t.to}
            className="tile pop-in"
            style={{ background: t.color, animationDelay: `${i * 60}ms` }}
            onClick={() => {
              sfx.tap();
              navigate(t.to);
            }}
            data-testid={`tile-${t.to}`}
          >
            <span className={`tile-icon ${/^[\u05D0-\u05EA]/.test(t.icon) ? 'heb-icon' : ''}`}>{t.icon}</span>
            <span className="tile-label nikud">{t.label}</span>
          </button>
        ))}
      </nav>
      <div className="home-foot">
        <NikudChips compact />
        <button
          className="parent-btn"
          aria-label="הורים – לחצו והחזיקו"
          data-testid="parent-btn"
          onPointerDown={() => (holdTimer.current = setTimeout(() => navigate('parent'), 1200))}
          onPointerUp={() => clearTimeout(holdTimer.current)}
          onPointerLeave={() => clearTimeout(holdTimer.current)}
          onContextMenu={(e) => e.preventDefault()}
        >
          ⚙️ <small>הורים (לחיצה ארוכה)</small>
        </button>
      </div>
    </div>
  );
}
