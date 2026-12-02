import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { PracticeBadge } from '../components/PracticeBadge';
import { SERIES_ENTRIES, extraVowels, seriesFor, storiesFor, STORY_ENTRIES, type SeriesEntry, type StoryEntry } from '../lib/content';
import { childLevel, useAppState } from '../state/store';
import { navigate } from '../lib/router';
import { VOWEL_BY_ID, VOWELS, type VowelId } from '../data/nikud';
import { syllable } from '../lib/hebrew';
import { sfx } from '../audio/sfx';
import { Character, Prop, resolveVisual } from '../components/characters';

function CoverArt({ cover, actors, small }: { cover: string; actors?: string[]; small?: boolean }) {
  const v = resolveVisual(cover) ?? (actors ?? []).map(resolveVisual).find(Boolean) ?? null;
  if (!v) return <span className={`story-cover-art${small ? ' small' : ''}`} aria-hidden />;
  return (
    <span className={`story-cover-art${small ? ' small' : ''}`} aria-hidden>
      {v.kind === 'character' ? <Character id={v.id} /> : <Prop id={v.id} />}
    </span>
  );
}

const VowelDots = ({ vowels }: { vowels: Set<VowelId> }) => (
  <span className="story-vowels">
    {VOWELS.filter((x) => vowels.has(x.id)).map(({ id: v }) => (
      <span key={v} className="vowel-dot nikud" style={{ background: VOWEL_BY_ID[v].color }}>
        {syllable('ב', v)}
      </span>
    ))}
  </span>
);

function StoryCard({ s, read, extra }: { s: StoryEntry; read: boolean; extra?: boolean }) {
  return (
    <button className={`story-card pop-in ${extra ? 'extra' : ''}`} onClick={() => { sfx.tap(); navigate(`stories/${s.id}`); }} data-testid={`story-${s.id}`}>
      <CoverArt cover={s.cover} actors={s.pages[0]?.actors} />
      <span className="story-title nikud">{s.title}</span>
      <VowelDots vowels={s.vowels} />
      {read && <span className="read-badge">⭐</span>}
    </button>
  );
}

function SeriesCard({ se, fits, read }: { se: SeriesEntry; fits: boolean; read: string[] }) {
  const done = se.chapters.filter((c) => read.includes(c.id)).length;
  return (
    <button className={`series-card pop-in ${fits ? '' : 'extra'}`} onClick={() => { sfx.tap(); navigate(`stories/series-${se.id}`); }} data-testid={`series-${se.id}`}>
      <CoverArt cover={se.cover} actors={se.chapters[0]?.pages[0]?.actors} />
      <span className="series-body">
        <span className="story-title nikud">{se.title}</span>
        <span className="chapter-progress" aria-label={`${done}/${se.chapters.length}`}>
          {se.chapters.map((c) => (
            <span key={c.id} className={`chap ${read.includes(c.id) ? 'on' : ''}`}>{c.chapter}</span>
          ))}
        </span>
        <VowelDots vowels={se.vowels} />
      </span>
    </button>
  );
}

export function Stories() {
  const state = useAppState();
  const { settings, progress } = state;
  const [onlyMine, setOnlyMine] = useState(true);
  const series = seriesFor(settings.vowels);
  const shownSeries = onlyMine ? series.filter((x) => x.fits) : series;
  const { exact, close } = storiesFor(settings.vowels);
  // age: stories at the child's level first
  const lvl = childLevel(state);
  const byLevel = (a: StoryEntry, b: StoryEntry) => Math.abs(a.level - lvl) - Math.abs(b.level - lvl);
  const short = onlyMine ? [...exact].sort(byLevel) : STORY_ENTRIES.filter((s) => !s.series);
  return (
    <div className="screen">
      <TopBar title={<span className="nikud">סִפּוּרִים</span>} />
      <PracticeBadge />
      <div className="row center">
        <label className="toggle" data-testid="only-mine">
          <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />
          <span>רק הניקוד שבחרתי</span>
        </label>
      </div>
      <h2 className="section-title nikud">📚 סִדְרוֹת</h2>
      <div className="series-grid" data-testid="series-grid">
        {shownSeries.map(({ entry, fits }) => (
          <SeriesCard key={entry.group} se={entry} fits={fits} read={progress.storiesRead} />
        ))}
        {shownSeries.length === 0 && (
          <p className="hint nikud" data-testid="stories-empty">אֵין סִדְרָה שֶׁמַּתְאִימָה לַנִּקּוּד שֶׁנִּבְחַר.</p>
        )}
      </div>
      <h2 className="section-title nikud">📖 סִפּוּרִים קְצָרִים</h2>
      <div className="story-grid" data-testid="story-grid">
        {short.map((s) => (
          <StoryCard key={s.id} s={s} read={progress.storiesRead.includes(s.id)} />
        ))}
      </div>
      {onlyMine && (
        <>
          {exact.length === 0 && <p className="hint">אין עדיין סיפור קצר רק עם הניקוד שנבחר – הנה הכי קרובים:</p>}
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

/** One series: its chapters in order, plus a switcher between nikud variants of the same plot. */
export function SeriesScreen({ id }: { id: string }) {
  const { settings, progress } = useAppState();
  const se = SERIES_ENTRIES.find((s) => s.id === id) ?? SERIES_ENTRIES[0];
  const variants = SERIES_ENTRIES.filter((s) => s.group === se.group);
  const firstUnread = se.chapters.find((c) => !progress.storiesRead.includes(c.id)) ?? se.chapters[0];
  return (
    <div className="screen">
      <TopBar title={<span className="nikud">{se.title}</span>} back="stories" />
      {variants.length > 1 && (
        <div className="variant-switch" data-testid="variant-switch">
          {variants.map((v) => (
            <button key={v.id} className={`choice small ${v.id === se.id ? 'on' : ''}`} onClick={() => navigate(`stories/series-${v.id}`)} data-testid={`variant-${v.id}`}>
              <span className="nikud">{v.variant}</span>
              {extraVowels(v.vowels, settings.vowels) === 0 && ' ✓'}
            </button>
          ))}
        </div>
      )}
      <div className="chapter-list" data-testid="chapter-list">
        {se.chapters.map((c) => {
          const read = progress.storiesRead.includes(c.id);
          return (
            <button key={c.id} className={`chapter-card pop-in ${c.id === firstUnread.id ? 'next' : ''}`} onClick={() => { sfx.tap(); navigate(`stories/${c.id}`); }} data-testid={`chapter-${c.chapter}`}>
              <span className="chapter-num">{c.chapter}</span>
              <CoverArt cover={c.cover} actors={c.pages[0]?.actors} small />
              <span className="story-title nikud">{c.title}</span>
              {read ? <span className="read-badge">⭐</span> : c.id === firstUnread.id && <span className="next-badge">▶</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
