import { TopBar } from '../components/TopBar';
import { PracticeBadge } from '../components/PracticeBadge';
import { LETTERS } from '../data/letters';
import { activeLetters } from '../lib/content';
import { fromFinal } from '../lib/hebrew';
import { navigate } from '../lib/router';
import { useAppState } from '../state/store';
import { sfx } from '../audio/sfx';

export function Letters() {
  const { progress } = useAppState();
  const act = activeLetters();
  const shown = LETTERS.filter((l) => act.includes(l.id) || act.includes(fromFinal(l.id)));
  return (
    <div className="screen">
      <TopBar title={<span className="nikud">אוֹתִיּוֹת</span>} />
      <PracticeBadge />
      <div className="letter-grid">
        {shown.map((l, i) => {
          const s = progress.letters[l.id] ?? 0;
          return (
            <button
              key={l.id}
              className={`letter-tile pop-in ${l.isFinal ? 'final' : ''}`}
              style={{ animationDelay: `${i * 20}ms` }}
              onClick={() => {
                sfx.tap();
                navigate(`letters/${encodeURIComponent(l.id)}`);
              }}
              data-testid={`letter-${l.id}`}
            >
              <span className="letter-glyph">{l.id}</span>
              {s > 0 && <span className="letter-stamp-mini" aria-hidden>🏅</span>}
              <span className="mini-stars">{'★'.repeat(s)}{'☆'.repeat(3 - s)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
