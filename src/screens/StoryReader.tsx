import { useEffect, useMemo, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { SceneView } from '../components/SceneView';
import { STORY_ENTRIES, seriesOf } from '../lib/content';
import { preloadAudio, speakTracked, speakWordOf, stopSpeaking } from '../audio/speech';
import { actions, useAppState } from '../state/store';
import { STARS_PER_STORY } from '../config';
import { celebrate } from '../lib/confetti';
import { sfx } from '../audio/sfx';
import { owlEncourage, owlSay, phrase, phraseFirst } from '../state/owl';
import { navigate } from '../lib/router';

type Phase = 'read' | 'quiz' | 'done';

function shuffleOpts<T>(opts: T[], seed: string): T[] {
  const a = [...opts];
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  for (let i = a.length - 1; i > 0; i--) {
    h = Math.imul(h, 1103515245) + 12345;
    const j = Math.abs(h) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function StoryReader({ id }: { id: string }) {
  const story = STORY_ENTRIES.find((s) => s.id === id) ?? STORY_ENTRIES[0];
  const series = seriesOf(story);
  const nextChapter = series?.chapters.find((c) => (c.chapter ?? 0) === (story.chapter ?? 0) + 1);
  const { progress } = useAppState();
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd');
  const [hl, setHl] = useState<number | null>(null);
  const [reading, setReading] = useState(false);
  const [phase, setPhase] = useState<Phase>('read');
  const [ready, setReady] = useState<Record<number, boolean>>({});
  const [tapped, setTapped] = useState<Record<number, number[]>>({});
  const [wrong, setWrong] = useState<string | null>(null);
  const cancel = useRef(false);
  const p = story.pages[page];
  const words = p.text.split(/\s+/);
  const back = series ? `stories/series-${series.id}` : 'stories';
  const pageReady = !!ready[page];
  const quizOpts = useMemo(() => shuffleOpts(story.quiz.options, story.id), [story]);

  useEffect(() => {
    setPage(0);
    setPhase('read');
    setReady({});
    setTapped({});
    setWrong(null);
    preloadAudio(story.pages.map((x) => x.text));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    cancel.current = true;
    stopSpeaking();
    setHl(null);
    setReading(false);
  }, [page, id]);
  useEffect(() => () => stopSpeaking(), []);

  const markTapped = (i: number) => {
    setTapped((prev) => {
      const cur = new Set(prev[page] ?? []);
      cur.add(i);
      const list = [...cur];
      if (list.length >= words.length) setReady((r) => ({ ...r, [page]: true }));
      return { ...prev, [page]: list };
    });
  };
  const markPageRead = () => {
    setTapped((prev) => ({ ...prev, [page]: words.map((_, i) => i) }));
    setReady((r) => ({ ...r, [page]: true }));
  };

  const readAll = async () => {
    cancel.current = false;
    setReading(true);
    await speakTracked(p.text, setHl, () => cancel.current);
    if (!cancel.current) markPageRead();
    setReading(false);
  };

  const go = (to: number) => {
    sfx.flip();
    setDir(to > page ? 'fwd' : 'back');
    setPage(to);
  };
  const next = () => {
    if (!pageReady) return;
    if (page < story.pages.length - 1) return go(page + 1);
    sfx.flip();
    setPhase('quiz');
  };

  const finish = (first: boolean) => {
    setPhase('done');
    if (first) {
      actions.markStory(story.id);
      actions.addStars(STARS_PER_STORY);
      actions.addNikudXp(story.vowels, 2);
    }
    celebrate();
    sfx.win();
    if (first && nextChapter) owlSay(phraseFirst('chapterUnlocked'), 'happy');
    else owlSay(phrase('storyDone'), 'happy', { withName: true });
  };

  const answerQuiz = (correct: boolean, label: string) => {
    if (correct) {
      sfx.correct();
      finish(!progress.storiesRead.includes(story.id));
    } else {
      sfx.gentle();
      setWrong(label);
      owlEncourage();
    }
  };

  const title = (
    <span className="nikud">
      {series && <span className="chapter-tag">{story.chapter}</span>}
      {story.title}
    </span>
  );

  if (phase === 'done')
    return (
      <div className="screen story-screen story-done-screen">
        <TopBar title={title} back={back} />
        <div className="story-done-card pop-in" data-testid="story-done">
          <div className="big-stars">{'⭐'.repeat(STARS_PER_STORY)}</div>
          <h2 className="nikud">כָּל הַכָּבוֹד!</h2>
          <p className="nikud hint">{story.title}</p>
          <div className="story-done-actions">
            <button
              className="story-nav-btn"
              onClick={() => {
                setPhase('read');
                setPage(0);
                setReady({});
                setTapped({});
                setWrong(null);
              }}
              aria-label="שוב"
            >
              🔄
            </button>
            {nextChapter ? (
              <button className="story-nav-btn primary next-chapter" onClick={() => navigate(`stories/${nextChapter.id}`)} data-testid="next-chapter">
                <span className="nikud">פֶּרֶק {nextChapter.chapter}</span> ⬅
              </button>
            ) : (
              <button className="story-nav-btn primary" onClick={() => navigate(back)} aria-label="לסיפורים">
                📚
              </button>
            )}
          </div>
        </div>
      </div>
    );

  if (phase === 'quiz')
    return (
      <div className="screen story-screen">
        <TopBar title={title} back={back} />
        <div className="story-quiz pop-in" data-testid="story-quiz">
          <SceneView scene={story.pages[story.pages.length - 1].scene ?? story.scene} actors={story.pages[story.pages.length - 1].actors} />
          <p className="story-quiz-q nikud">{story.quiz.question}</p>
          <div className="story-quiz-options">
            {quizOpts.map((o) => (
              <button
                key={o.text}
                className={`story-quiz-option nikud ${wrong === o.text ? 'wrong' : ''}`}
                onClick={() => answerQuiz(o.correct, o.text)}
                data-testid={o.correct ? 'story-quiz-correct' : 'story-quiz-option'}
              >
                {o.text}
              </button>
            ))}
          </div>
        </div>
      </div>
    );

  const heard = new Set(tapped[page] ?? []);

  return (
    <div className="screen story-screen">
      <TopBar title={title} back={back} />
      <div className={`story-page turn-${dir}`} key={`${id}-${page}`}>
        <SceneView scene={p.scene ?? story.scene} actors={p.actors} />
        <div className="story-text-wrap">
          <p className="story-text nikud" data-testid="story-text">
            {words.map((w, i) => (
              <button
                key={i}
                className={`word ${hl === i ? 'hl' : ''} ${heard.has(i) ? 'read' : ''}`}
                onClick={() => {
                  cancel.current = true;
                  setHl(i);
                  sfx.tap();
                  markTapped(i);
                  void speakWordOf(p.text, i).then(() => setHl((h) => (h === i ? null : h)));
                }}
                data-testid="story-word"
              >
                {w}
              </button>
            ))}
          </p>
          {!pageReady && (
            <p className="story-hint nikud" data-testid="story-read-hint">
              לַחֲצוּ עַל כָּל מִלָּה, אוֹ עַל ▶️, כְּדֵי לְהַמְשִׁיךְ.
            </p>
          )}
        </div>
      </div>
      <div className="story-controls">
        <button className="story-nav-btn" disabled={page === 0} onClick={() => go(page - 1)} aria-label="הקודם" data-testid="story-prev">
          ➜
        </button>
        <button className="story-read-btn" onClick={readAll} disabled={reading} data-testid="read-along" aria-label="הקראה">
          {reading ? '🔊' : '▶️'}
        </button>
        <span className="page-dots" aria-label={`עמוד ${page + 1} מתוך ${story.pages.length}`}>
          {story.pages.map((_, i) => (
            <span key={i} className={`dot ${i === page ? 'on' : ''} ${i < page || ready[i] ? 'done' : ''}`} />
          ))}
        </span>
        <button
          className="story-nav-btn primary"
          onClick={next}
          disabled={!pageReady}
          aria-label="הבא"
          data-testid="story-next"
        >
          ⬅
        </button>
      </div>
    </div>
  );
}
