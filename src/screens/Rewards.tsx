import { TopBar } from '../components/TopBar';
import { STICKERS } from '../data/stickers';
import { STARS_PER_STICKER } from '../config';
import { useAppState } from '../state/store';
import { Mascot } from '../components/Mascot';
import { sfx } from '../audio/sfx';
import { burst } from '../lib/confetti';

export function Rewards() {
  const { progress } = useAppState();
  const toNext = STARS_PER_STICKER - (progress.stars % STARS_PER_STICKER);
  const pct = ((progress.stars % STARS_PER_STICKER) / STARS_PER_STICKER) * 100;
  return (
    <div className="screen">
      <TopBar title={<span className="nikud">הַפְּרָסִים שֶׁלִּי</span>} />
      <div className="rewards-head">
        <Mascot mood="happy" size={110} animKey={3} />
        <div>
          <div className="big-number">⭐ {progress.stars}</div>
          {progress.stickers < STICKERS.length && (
            <div className="next-sticker">
              <div className="meter"><div className="meter-fill" style={{ width: `${pct}%` }} /></div>
              <span>עוד {toNext} ⭐ ← 🎁</span>
            </div>
          )}
        </div>
      </div>
      <div className="sticker-grid" data-testid="sticker-grid">
        {STICKERS.map((s, i) => {
          const have = i < progress.stickers;
          return (
            <button
              key={i}
              className={`sticker ${have ? 'have pop-in' : 'locked'}`}
              onClick={(e) => {
                if (!have) return;
                sfx.sparkle();
                const r = e.currentTarget.getBoundingClientRect();
                burst((r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight);
              }}
            >
              {have ? s : '❔'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
