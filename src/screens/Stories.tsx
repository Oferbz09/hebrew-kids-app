import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { NikudChips } from '../components/NikudChips';
import { storiesFor, STORY_ENTRIES, type StoryEntry } from '../lib/content';
import { useAppState } from '../state/store';
import { navigate } from '../lib/router';
import { VOWEL_BY_ID, VOWELS } from '../data/nikud';
import { syllable } from '../lib/hebrew';
import { sfx } from '../audio/sfx';

function StoryCard({ s, read, extra }: { s: StoryEntry; read: boolean; extra?: boolean }) {
  return (
    <button
      className={`story-card pop-in ${extra ? 'extra' : ''}`}
      onClick={() => {
        sfx.tap();
        navigate(`stories/${s.id}`);
      }}
      data-testid={`story-${s.id}`}
    >
      <span className="story-cover">{s.cover}</span>
      <span className="story-title nikud">{s.title}</span>
      <span className="story-vowels">
        {VOWELS.filter((x) => s.vowels.has(x.id)).map(({ id: v }) => (
          <span key={v} className="vowel-dot nikud" style={{ background: VOWEL_BY_ID[v].color }}>
            {syllable('ב', v)}
          </span>
        ))}
      </span>
      {read && <span className="read-badge">⭐</span>}
    </button>
  );
}

export function Stories() {
  const { settings, progress } = useAppState();
  const [onlyMine, setOnlyMine] = useState(true);
  const { exact, close } = storiesFor(settings.vowels);
  return (
    <div className="screen">
      <TopBar title={<span className="nikud">סִפּוּרִים</span>} />
      <NikudChips editable />
      <div className="row center">
        <label className="toggle" data-testid="only-mine">
          <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />
          <span>רק הניקוד שבחרתי ({exact.length})</span>
        </label>
      </div>
      <div className="story-grid" data-testid="story-grid">
        {(onlyMine ? exact : STORY_ENTRIES).map((s) => (
          <StoryCard key={s.id} s={s} read={progress.storiesRead.includes(s.id)} />
        ))}
      </div>
      {onlyMine && (
        <>
          {exact.length === 0 && <p className="hint">אין עדיין סיפור רק עם הניקוד שנבחר – הנה הכי קרובים:</p>}
          {exact.length > 0 && close.length > 0 && <p className="hint">עוד סיפורים (עם ניקוד נוסף):</p>}
          <div className="story-grid">
            {close.slice(0, exact.length === 0 ? 6 : 4).map((s) => (
              <StoryCard key={s.id} s={s} read={progress.storiesRead.includes(s.id)} extra />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
