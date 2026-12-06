import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { STICKERS, stickerNeed } from '../data/stickers';
import { STARS_PER_STICKER, STARS_PER_ROUND, STARS_PER_STORY } from '../config';
import { useAppState } from '../state/store';
import { Mascot } from '../components/Mascot';
import { sfx } from '../audio/sfx';
import { burst } from '../lib/confetti';
import { owlSay } from '../state/owl';
import { bgPrizes } from '../assets/art';

const HOW = 'כָּל כּוֹכָב מְקָרֵב מַדְבֵּקָה! כּוֹתְבִים אוֹת, מְסַיְּמִים מִשְׂחָק אוֹ קוֹרְאִים סִפּוּר – וּמְקַבְּלִים כּוֹכָבִים. עֶשֶׂר כּוֹכָבִים – מַדְבֵּקָה חֲדָשָׁה!';

export function Rewards() {
  const { progress } = useAppState();
  const [how, setHow] = useState(false);
  const haveAll = progress.stickers >= STICKERS.length;
  const into = progress.stars % STARS_PER_STICKER;
  const toNext = haveAll ? 0 : STARS_PER_STICKER - into;
  const pct = haveAll ? 100 : (into / STARS_PER_STICKER) * 100;
  const next = STICKERS[progress.stickers];

  const explain = () => {
    setHow((v) => !v);
    if (!how) {
      sfx.tap();
      owlSay('כָּל כּוֹכָב מְקָרֵב מַדְבֵּקָה!', 'happy', { speak: true, ms: 4000 });
    }
  };

  return (
    <div className="screen rewards-screen">
      <img className="page-bg" src={bgPrizes} alt="" draggable={false} />
      <TopBar title={<span className="nikud">הַפְּרָסִים שֶׁלִּי</span>} />
      <div className="rewards-head">
        <Mascot mood="happy" size={96} animKey={3} />
        <div className="rewards-progress" data-testid="prize-progress">
          <div className="big-number">⭐ {progress.stars}</div>
          {!haveAll ? (
            <>
              <div className="meter" aria-label={`עוד ${toNext} כוכבים למדבקה`}>
                <div className="meter-fill" style={{ width: `${pct}%` }} />
              </div>
              <p className="next-sticker nikud">
                עוֹד <strong>{toNext}</strong> כּוֹכָבִים ← {next.emoji} {next.name}
              </p>
            </>
          ) : (
            <p className="next-sticker nikud">קִבַּלְתְּ אֶת כָּל הַמַּדְבֵּקוֹת!</p>
          )}
        </div>
      </div>

      <button className="how-prizes" data-testid="how-prizes" onClick={explain}>
        ❓ <span className="nikud">אֵיךְ מְקַבְּלִים פְּרָסִים?</span>
      </button>
      {how && (
        <div className="how-prizes-box panel" data-testid="how-prizes-box">
          <p className="nikud">{HOW}</p>
          <ul className="earn-list nikud">
            <li>כּוֹתְבִים אוֹת יָפֶה – כּוֹכָבִים</li>
            <li>מְסַיְּמִים מִשְׂחָק – {STARS_PER_ROUND} כּוֹכָבִים</li>
            <li>קוֹרְאִים סִפּוּר – {STARS_PER_STORY} כּוֹכָבִים</li>
            <li>כָּל {STARS_PER_STICKER} כּוֹכָבִים – מַדְבֵּקָה חֲדָשָׁה</li>
          </ul>
        </div>
      )}

      <div className="sticker-grid" data-testid="sticker-grid">
        {STICKERS.map((s, i) => {
          const have = i < progress.stickers;
          const need = stickerNeed(i, STARS_PER_STICKER);
          return (
            <button
              key={i}
              className={`sticker ${have ? 'have pop-in' : 'locked'}`}
              data-testid={`sticker-${i}`}
              data-unlocked={have ? '1' : '0'}
              aria-label={have ? s.name : `${s.name}, נעול, צריך ${need} כוכבים`}
              onClick={(e) => {
                if (!have) {
                  sfx.gentle();
                  owlSay(`עוֹד ${Math.max(0, need - progress.stars)} כּוֹכָבִים לַמַּדְבֵּקָה ${s.name}`, 'think');
                  return;
                }
                sfx.sparkle();
                const r = e.currentTarget.getBoundingClientRect();
                burst((r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight);
              }}
            >
              <span className="sticker-art">{have ? s.emoji : '🎁'}</span>
              <span className="sticker-label nikud">{have ? s.name : `${need} ⭐`}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
