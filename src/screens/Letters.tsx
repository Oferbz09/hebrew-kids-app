import { TopBar } from '../components/TopBar';
import { LETTERS } from '../data/letters';
import { navigate } from '../lib/router';
import { useAppState } from '../state/store';
import { sfx } from '../audio/sfx';

export function Letters() {
  const { progress } = useAppState();
  return (
    <div className="screen">
      <TopBar title={<span className="nikud">אוֹתִיּוֹת</span>} />
      <div className="letter-grid">
        {LETTERS.map((l, i) => {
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
              <span className="mini-stars">{'★'.repeat(s)}{'☆'.repeat(3 - s)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
