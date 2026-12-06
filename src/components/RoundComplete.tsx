import { useEffect } from 'react';
import { celebrate } from '../lib/confetti';
import { sfx } from '../audio/sfx';
import { owlSay, phrase } from '../state/owl';
import { Mascot } from './Mascot';
import { navigate } from '../lib/router';

/** End-of-round celebration. There's no failing – just "again" or "back". */
export function RoundComplete({ stars, onAgain, back = 'games' }: { stars: number; onAgain: () => void; back?: string }) {
  useEffect(() => {
    celebrate();
    sfx.win();
    owlSay(phrase('roundDone'), 'happy', { ms: 4000, withName: Math.random() < 0.5 });
  }, []);
  return (
    <div className="round-complete pop-in" data-testid="round-complete">
      <Mascot mood="happy" size={150} animKey={1} />
      <div className="big-stars sparkle">{'⭐'.repeat(stars)}</div>
      <p className="celebrate-title nikud">כַּמָּה כֵּיף!</p>
      <div className="row">
        <button className="big-btn green" onClick={onAgain} data-testid="again">
          🔄 <span className="nikud">שׁוּב</span>
        </button>
        <button className="big-btn" onClick={() => navigate(back)}>
          🏠
        </button>
      </div>
    </div>
  );
}
