import { useEffect, useState } from 'react';
import { Mascot } from '../components/Mascot';
import { navigate } from '../lib/router';
import { useAppState } from '../state/store';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { APP_TITLE, STARS_PER_STICKER } from '../config';
import { STICKERS } from '../data/stickers';
import { PracticeBadge } from '../components/PracticeBadge';
import { phraseFirst } from '../state/owl';
import { PHRASES } from '../data/phrases';

const TILES = [
  { to: 'letters', icon: 'אב', label: 'אוֹתִיּוֹת', color: '#ff8fab' },
  { to: 'nikud', icon: '🎵', label: 'צְלִילִים וְנִקּוּד', color: '#ffc75f' },
  { to: 'stories', icon: '📖', label: 'סִפּוּרִים', color: '#8fd3fe' },
  { to: 'games', icon: '🎮', label: 'מִשְׂחָקִים', color: '#b9fbc0' },
  { to: 'map', icon: '🗺️', label: 'הַמַּפָּה שֶׁלִּי', color: '#cdb4db' },
  { to: 'rewards', icon: '🏆', label: 'פְּרָסִים', color: '#ffd6a5' },
];

export function Home() {
  const { progress, settings, profile } = useAppState();
  const name = profile.name.trim();
  // greeting: "שָׁלוֹם, <name>! מָה נִלְמַד הַיּוֹם?" – the recorded part is the phrase itself
  const hint = phraseFirst('homeHint');
  const greetText = name ? `שָׁלוֹם, ${name}! ${hint}` : PHRASES.greet[0] as string;
  const [k, setK] = useState(0);
  const [mood, setMood] = useState<'wave' | 'encourage'>('wave');

  const say = () => {
    if (!settings.owlSpeaks) return;
    if (name) void speak(hint, { speechText: greetText });
    else void speak(greetText);
  };
  useEffect(() => {
    const t = setTimeout(say, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="screen home">
      <div className="home-top">
        <button
          className="parent-access"
          aria-label="הגדרות הורים"
          data-testid="parent-btn"
          onClick={() => navigate('parent')}
        >
          ⚙️ <span className="parent-access-label">הוֹרִים</span>
        </button>
        <h1 className="app-title nikud">{APP_TITLE}</h1>
        <button className="star-pill prize-pill" onClick={() => navigate('rewards')} aria-label="פרסים">
          ⭐ <span data-testid="star-count">{progress.stars}</span>
          {progress.stickers < STICKERS.length && (
            <span className="to-prize nikud" data-testid="stars-to-prize">
              עוֹד {STARS_PER_STICKER - (progress.stars % STARS_PER_STICKER)}
            </span>
          )}
        </button>
      </div>
      <div className="home-hero">
        <Mascot
          mood={mood}
          text={greetText}
          animKey={k}
          size={180}
          bubbleSide="top"
          onClick={() => {
            // a short wiggle and repeat the greeting – never random sentences
            setMood('encourage');
            setK((x) => x + 1);
            say();
          }}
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
        <PracticeBadge />
      </div>
    </div>
  );
}
