import { useEffect, useState } from 'react';
import { onReward, type RewardEvent } from '../state/store';
import { celebrate } from '../lib/confetti';
import { sfx } from '../audio/sfx';
import { owlSay, phrase } from '../state/owl';
import { VOWEL_BY_ID, type VowelId } from '../data/nikud';
import { syllable } from '../lib/hebrew';

/** Global overlay: flying stars, new sticker & level-up popups. */
export function RewardLayer() {
  const [stars, setStars] = useState<{ id: number; amount: number }[]>([]);
  const [popup, setPopup] = useState<RewardEvent | null>(null);

  useEffect(() => {
    const timers: number[] = [];
    const unsub = onReward((e) => {
      if (e.type === 'stars') {
        const id = Date.now() + Math.random();
        setStars((s) => [...s, { id, amount: e.amount }]);
        timers.push(window.setTimeout(() => setStars((s) => s.filter((x) => x.id !== id)), 1400));
      } else {
        timers.push(
          window.setTimeout(() => {
            setPopup(e);
            timers.push(window.setTimeout(() => setPopup((cur) => (cur === e ? null : cur)), 2800));
            celebrate();
            sfx.win();
            if (e.type === 'sticker') owlSay(phrase('sticker'), 'happy');
          }, 600),
        );
      }
    });
    return () => {
      unsub();
      timers.forEach(clearTimeout);
      setPopup(null);
    };
  }, []);

  return (
    <>
      {stars.map((s) => (
        <div key={s.id} className="fly-stars" aria-hidden>
          {'⭐'.repeat(Math.min(s.amount, 5))}
        </div>
      ))}
      {popup && (
        <div className="reward-toast" data-testid="reward-popup" aria-live="polite">
          <div className="modal pop-in">
            {popup.type === 'sticker' ? (
              <>
                <div className="sticker-big">{popup.sticker}</div>
                <div className="modal-title nikud">מַדְבֵּקָה חֲדָשָׁה!</div>
                {popup.name && <div className="sticker-name nikud">{popup.name}</div>}
              </>
            ) : popup.type === 'level' ? (
              <>
                <div className="sticker-big nikud" style={{ color: VOWEL_BY_ID[popup.label as VowelId]?.color }}>
                  {syllable('ב', popup.label as VowelId)}
                </div>
                <div className="modal-title nikud">
                  {phrase('levelUp')} {'⭐'.repeat(popup.level)}
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}
