import { useEffect, useState } from 'react';
import { onReward, type RewardEvent } from '../state/store';
import { celebrate } from '../lib/confetti';
import { sfx } from '../audio/sfx';
import { owlSay } from '../state/owl';
import { PHRASES } from '../data/phrases';
import { VOWEL_BY_ID, type VowelId } from '../data/nikud';
import { syllable } from '../lib/hebrew';

/** Global overlay: flying stars, new sticker & level-up popups. */
export function RewardLayer() {
  const [stars, setStars] = useState<{ id: number; amount: number }[]>([]);
  const [popup, setPopup] = useState<RewardEvent | null>(null);

  useEffect(
    () =>
      onReward((e) => {
        if (e.type === 'stars') {
          const id = Date.now() + Math.random();
          setStars((s) => [...s, { id, amount: e.amount }]);
          setTimeout(() => setStars((s) => s.filter((x) => x.id !== id)), 1400);
        } else {
          setTimeout(() => {
            setPopup(e);
            setTimeout(() => setPopup((cur) => (cur === e ? null : cur)), 2800);
            celebrate();
            sfx.win();
            if (e.type === 'sticker') owlSay(PHRASES.sticker[0], 'happy');
          }, 600);
        }
      }),
    [],
  );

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
              </>
            ) : popup.type === 'level' ? (
              <>
                <div className="sticker-big nikud" style={{ color: VOWEL_BY_ID[popup.label as VowelId]?.color }}>
                  {syllable('ב', popup.label as VowelId)}
                </div>
                <div className="modal-title nikud">
                  עָלִית שָׁלָב! {'⭐'.repeat(popup.level)}
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}
