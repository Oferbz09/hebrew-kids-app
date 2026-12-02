import { useEffect, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { SceneView } from '../components/SceneView';
import { STORY_ENTRIES, seriesOf } from '../lib/content';
import { preloadAudio, speakTracked, speakWordOf, stopSpeaking } from '../audio/speech';
import { actions, useAppState } from '../state/store';
import { STARS_PER_STORY } from '../config';
import { celebrate } from '../lib/confetti';
import { sfx } from '../audio/sfx';
import { owlSay, phrase, phraseFirst } from '../state/owl';
import { navigate } from '../lib/router';
import { Mascot } from '../components/Mascot';

export function StoryReader({ id }: { id: string }) {
  const story = STORY_ENTRIES.find((s) => s.id === id) ?? STORY_ENTRIES[0];
  const series = seriesOf(story);
  const nextChapter = series?.chapters.find((c) => (c.chapter ?? 0) === (story.chapter ?? 0) + 1);
  const { progress } = useAppState();
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd');
  const [hl, setHl] = useState<number | null>(null);
  const [reading, setReading] = useState(false);
  const [finished, setFinished] = useState(false);
  const cancel = useRef(false);
  const p = story.pages[page];
  const words = p.text.split(/\s+/);
  const back = series ? `stories/series-${series.id}` : 'stories';

  useEffect(() => {
    setPage(0);
    setFinished(false);
    preloadAudio(story.pages.map((x) => x.text));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    cancel.current = true;
    stopSpeaking();
    setHl(null);
    setReading(false);
  }, [page, id]);
  useEffect(() => () => stopSpeaking(), []);

  const readAll = async () => {
    cancel.current = false;
    setReading(true);
    await speakTracked(p.text, setHl, () => cancel.current);
    setReading(false);
  };

  const go = (to: number) => {
    sfx.flip();
    setDir(to > page ? 'fwd' : 'back');
    setPage(to);
  };
  const next = () => {
    if (page < story.pages.length - 1) return go(page + 1);
    sfx.flip();
    setFinished(true);
    const first = !progress.storiesRead.includes(story.id);
    actions.markStory(story.id);
    actions.addStars(STARS_PER_STORY);
    actions.addNikudXp(story.vowels, 2);
    celebrate();
    sfx.win();
    if (nextChapter && first) owlSay(phraseFirst('chapterUnlocked'), 'happy');
    else owlSay(phrase('storyDone'), 'happy', { withName: true });
  };

  const title = (
    <span className="nikud">
      {series && <span className="chapter-tag">{story.chapter}</span>}
      {story.title}
    </span>
  );

  if (finished)
    return (
      <div className="screen">
        <TopBar title={title} back={back} />
        <div className="round-complete pop-in" data-testid="story-done">
          <Mascot mood="happy" size={170} animKey={2} />
          <div className="big-stars">{'⭐'.repeat(STARS_PER_STORY)}</div>
          <div className="row">
            <button className="big-btn" onClick={() => { setFinished(false); setPage(0); }} aria-label="שוב">🔄</button>
            {nextChapter ? (
              <button className="big-btn green next-chapter" onClick={() => navigate(`stories/${nextChapter.id}`)} data-testid="next-chapter">
                <span className="nikud">פֶּרֶק {nextChapter.chapter}</span> ⬅
              </button>
            ) : (
              <button className="big-btn green" onClick={() => navigate(back)} aria-label="לסיפורים">📚</button>
            )}
          </div>
        </div>
      </div>
    );

  return (
    <div className="screen story-screen">
      <TopBar title={title} back={back} />
      <div className={`story-page turn-${dir}`} key={`${id}-${page}`}>
        <SceneView scene={p.scene ?? story.scene} actors={p.actors} />
        <p className="story-text nikud" data-testid="story-text">
          {words.map((w, i) => (
            <button
              key={i}
              className={`word ${hl === i ? 'hl' : ''}`}
              onClick={() => {
                cancel.current = true;
                setHl(i);
                sfx.tap();
                void speakWordOf(p.text, i).then(() => setHl((h) => (h === i ? null : h)));
              }}
              data-testid="story-word"
            >
              {w}
            </button>
          ))}
        </p>
      </div>
      <div className="story-controls">
        <button className="icon-btn" disabled={page === 0} onClick={() => go(page - 1)} aria-label="הקודם" data-testid="story-prev">
          ➜
        </button>
        <button className="big-btn read-btn" onClick={readAll} disabled={reading} data-testid="read-along" aria-label="הקראה">
          {reading ? '🔊' : '▶️'}
        </button>
        <span className="page-dots" aria-label={`עמוד ${page + 1} מתוך ${story.pages.length}`}>
          {story.pages.map((_, i) => (
            <span key={i} className={`dot ${i === page ? 'on' : ''} ${i < page ? 'done' : ''}`} />
          ))}
        </span>
        <button className="icon-btn green" onClick={next} aria-label="הבא" data-testid="story-next">
          ⬅
        </button>
      </div>
    </div>
  );
}
