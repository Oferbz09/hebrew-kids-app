import { useEffect } from 'react';
import { celebrate } from '../lib/confetti';
import { sfx } from '../audio/sfx';
import { owlSay } from '../state/owl';
import { PHRASES } from '../data/phrases';
import { pick } from '../lib/hebrew';
import { Mascot } from './Mascot';
import { navigate } from '../lib/router';

/** End-of-round celebration. There's no failing – just "again" or "back". */
export function RoundComplete({ stars, onAgain, back = 'games' }: { stars: number; onAgain: () => void; back?: string }) {
  useEffect(() => {
    celebrate();
    sfx.win();
    owlSay(pick(PHRASES.roundDone), 'happy', { ms: 4000 });
  }, []);
  return (
    <div className="round-complete pop-in" data-testid="round-complete">
      <Mascot mood="happy" size={170} animKey={1} />
      <div className="big-stars">{'⭐'.repeat(stars)}</div>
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
