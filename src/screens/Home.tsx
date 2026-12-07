import { useEffect, useState } from 'react';
import { Mascot } from '../components/Mascot';
import luluImg from '../assets/mascot-lulu.webp';
import { navigate } from '../lib/router';
import { useAppState } from '../state/store';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { APP_TITLE, STARS_PER_STICKER } from '../config';
import { STICKERS } from '../data/stickers';
import { PracticeBadge } from '../components/PracticeBadge';
import { phraseFirst } from '../state/owl';
import { PHRASES } from '../data/phrases';
import { bgHome } from '../assets/art';

const TILES = [
  { to: 'letters', icon: 'א', label: 'אוֹתִיּוֹת', color: '#c9a0f0' },
  { to: 'nikud', icon: '•••', label: 'נִקּוּד', color: '#6ec8f5' },
  { to: 'stories', icon: '📖', label: 'סִפּוּרִים', color: '#8ed67c' },
  { to: 'games', icon: '🎮', label: 'מִשְׂחָקִים', color: '#ffb15a' },
  { to: 'map', icon: '🗺️', label: 'הַמַּפָּה', color: '#f4a4c8' },
  { to: 'rewards', icon: '🏆', label: 'פְּרָסִים', color: '#ffd36a' },
];

export function Home() {
  const { progress, settings, profile } = useAppState();
  const name = profile.name.trim();
  const hint = phraseFirst('homeHint');
  const greetText = name ? `שָׁלוֹם, ${name}! ${hint}` : (PHRASES.greet[0] as string);
  const [k, setK] = useState(0);
  const [mood, setMood] = useState<'wave' | 'encourage'>('wave');

  const haveAll = progress.stickers >= STICKERS.length;
  const into = progress.stars % STARS_PER_STICKER;
  const goal = haveAll ? Math.max(progress.stars, 1) : (Math.floor(progress.stars / STARS_PER_STICKER) + 1) * STARS_PER_STICKER;
  const pct = haveAll ? 100 : (into / STARS_PER_STICKER) * 100;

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
      <img className="home-bg" src={bgHome} alt="" draggable={false} />
      <div className="home-top">
        <button
          className="parent-access clay"
          aria-label="הגדרות הורים"
          data-testid="parent-btn"
          onClick={() => navigate('parent')}
        >
          ⚙️ <span className="parent-access-label">הוֹרִים</span>
        </button>
        <h1 className="app-title nikud">{APP_TITLE}</h1>
        <button className="star-pill prize-pill clay" onClick={() => navigate('rewards')} aria-label="פרסים">
          ⭐ <span data-testid="star-count">{progress.stars}</span>
          {progress.stickers < STICKERS.length && (
            <span className="to-prize nikud" data-testid="stars-to-prize">
              עוֹד {STARS_PER_STICKER - (progress.stars % STARS_PER_STICKER)}
            </span>
          )}
        </button>
      </div>
      <button
        type="button"
        className="teach-entry clay pop-in"
        onClick={() => {
          sfx.tap();
          navigate('teach');
        }}
        data-testid="teach-entry"
      >
      <img src={luluImg} alt="" className="teach-entry-img" draggable={false} />
      <span className="teach-entry-text">
        <span className="tile-label nikud">לַמְּדִי אֶת לוּלוּ</span>
        <small className="nikud">לוּלוּ צְרִיכָה אֶת הָעֶזְרָה שֶׁלָּךְ!</small>
      </span>
      </button>
      <div className="home-stage">
        <div className="home-owl">
          <Mascot
            mood={mood}
            text={greetText}
            animKey={k}
            size={132}
            bubbleSide="end"
            onClick={() => {
              setMood('encourage');
              setK((x) => x + 1);
              say();
            }}
          />
        </div>
        <nav className="island-path">
          {TILES.map((t, i) => (
            <button
              key={t.to}
              className="island-tile clay pop-in"
              style={{ ['--island' as string]: t.color, animationDelay: `${i * 60}ms` }}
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
      </div>
      <div className="home-foot">
        <div className="progress-island" data-testid="home-progress">
          <span className="progress-badge" aria-hidden>⭐</span>
          <div className="progress-track" aria-hidden>
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="progress-count">{progress.stars}/{goal}</span>
        </div>
        <PracticeBadge />
      </div>
    </div>
  );
}
