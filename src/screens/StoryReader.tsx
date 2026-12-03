import { useEffect, useMemo, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { ArrowIcon } from '../components/ArrowIcon';
import { SceneView } from '../components/SceneView';
import { STORY_ENTRIES, seriesOf } from '../lib/content';
import { inferPageCheck, promptOf, sameWord, type PageCheck } from '../lib/pageCheck';
import { preloadAudio, speak, speakTracked, speakWordOf, stopSpeaking } from '../audio/speech';
import { actions, getState, useAppState } from '../state/store';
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
  const saved = progress.storyCursor?.[id];
  const [page, setPage] = useState(saved?.page ?? 0);
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd');
  const [hl, setHl] = useState<number | null>(null);
  const [reading, setReading] = useState(false);
  const [phase, setPhase] = useState<Phase>(saved?.phase === 'quiz' ? 'quiz' : 'read');
  const [ready, setReady] = useState<Record<number, boolean>>(
    Object.fromEntries((saved?.ready ?? []).map((i: number) => [i, true])),
  );
  const [wrong, setWrong] = useState<string | null>(null);
  const skipSave = useRef(true);
  const cancel = useRef(false);
  const p = story.pages[page];
  const words = p.text.split(/\s+/);
  const back = series ? `stories/series-${series.id}` : 'stories';
  const pageReady = !!ready[page];
  const check: PageCheck = useMemo(
    () => inferPageCheck(p, story, page),
    // page text is stable per story+index
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [story.id, page],
  );
  const quizOpts = useMemo(() => shuffleOpts(story.quiz.options, story.id), [story]);
  const askOpts = useMemo(
    () => (check.kind === 'ask' ? shuffleOpts(check.options, `${story.id}:${page}`) : []),
    [check, story.id, page],
  );

  useEffect(() => {
    const cur = getState().progress.storyCursor?.[id];
    setPage(cur?.page ?? 0);
    setPhase(cur?.phase === 'quiz' ? 'quiz' : 'read');
    setReady(Object.fromEntries((cur?.ready ?? []).map((i: number) => [i, true])));
    setWrong(null);
    skipSave.current = true;
    preloadAudio(story.pages.map((x) => x.text));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    if (phase === 'done') {
      actions.clearStoryCursor(id);
      return;
    }
    const readyPages = Object.entries(ready)
      .filter(([, v]) => v)
      .map(([k]) => Number(k));
    actions.saveStoryCursor(id, { page, ready: readyPages, phase });
  }, [id, page, ready, phase]);
  useEffect(() => {
    cancel.current = true;
    stopSpeaking();
    setHl(null);
    setReading(false);
    setWrong(null);
  }, [page, id]);
  useEffect(() => () => stopSpeaking(), []);

  const speakPrompt = (text: string) => {
    void speak(text, { interrupt: true });
  };

  // Auto-read the page check (or tap prompt) when it appears, so a non-reader can hear it.
  useEffect(() => {
    if (phase !== 'read' || pageReady) return;
    const text = promptOf(check);
    const t = window.setTimeout(() => speakPrompt(text), 280);
    return () => window.clearTimeout(t);
  }, [story.id, page, check, pageReady, phase]);

  useEffect(() => {
    if (phase !== 'quiz') return;
    const t = window.setTimeout(() => speakPrompt(story.quiz.question), 280);
    return () => window.clearTimeout(t);
  }, [phase, story.id, story.quiz.question]);

  const passPage = () => {
    setReady((r) => ({ ...r, [page]: true }));
    setWrong(null);
  };

  const onWrong = (key: string) => {
    sfx.gentle();
    setWrong(key);
    window.setTimeout(() => setWrong((w) => (w === key ? null : w)), 700);
  };

  const onTapWord = (i: number, raw: string) => {
    if (check.kind !== 'tap' || pageReady) {
      cancel.current = true;
      setHl(i);
      void speakWordOf(p.text, i).then(() => setHl((h) => (h === i ? null : h)));
      return;
    }
    cancel.current = true;
    setHl(i);
    void speakWordOf(p.text, i).then(() => setHl((h) => (h === i ? null : h)));
    if (sameWord(raw, check.word)) {
      sfx.correct();
      passPage();
    } else {
      onWrong(`w${i}`);
    }
  };

  const onAsk = (correct: boolean, label: string) => {
    if (pageReady) return;
    if (correct) {
      sfx.correct();
      passPage();
    } else {
      onWrong(label);
    }
  };

  const readAll = async () => {
    cancel.current = false;
    setReading(true);
    await speakTracked(p.text, setHl, () => cancel.current);
    setReading(false);
    if (!cancel.current && !pageReady) {
      await speak(promptOf(check), { interrupt: false });
    }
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

  const restart = () => {
    sfx.flip();
    setPhase('read');
    setPage(0);
    setReady({});
    setWrong(null);
    actions.clearStoryCursor(id);
  };

  const finish = (first: boolean) => {
    setPhase('done');
    actions.clearStoryCursor(id);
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
            <button className="story-nav-btn" onClick={restart} aria-label="שוב" data-testid="story-restart">
              🔄
            </button>
            {nextChapter ? (
              <button className="story-nav-btn primary next-chapter" onClick={() => navigate(`stories/${nextChapter.id}`)} data-testid="next-chapter">
                <span className="nikud">פֶּרֶק {nextChapter.chapter}</span> <ArrowIcon flip />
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
          <p className="story-quiz-q nikud">
              <button
                type="button"
                className="story-q-speak"
                onClick={() => speakPrompt(story.quiz.question)}
                data-testid="story-q-speak"
                aria-label="הקשיבו לשאלה"
              >
                <span aria-hidden>🔊</span>
              </button>
              <span>{story.quiz.question}</span>
          </p>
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
          <button type="button" className="story-restart" onClick={restart} data-testid="story-restart">
            <span className="nikud">הַתְחִילוּ מֵחָדָשׁ</span>
          </button>
        </div>
      </div>
    );

  return (
    <div className="screen story-screen">
      <TopBar title={title} back={back} />
      <div className={`story-page turn-${dir}`} key={`${id}-${page}`}>
        <SceneView scene={p.scene ?? story.scene} actors={p.actors} />
        <div className="story-text-wrap" data-testid="story-text-wrap">
          <div className="story-text-tools">
            <button
              type="button"
              className="story-listen"
              onClick={readAll}
              disabled={reading}
              data-testid="story-listen"
              aria-label="הקשיבו לדף"
            >
              <span aria-hidden>{reading ? '🔊' : '🔈'}</span>
              <span className="nikud">{reading ? 'מַקְרִיאִים…' : 'שִׁמְעוּ אֶת הַדַּף'}</span>
            </button>
            {(page > 0 || pageReady || Object.keys(ready).length > 0) && (
              <button type="button" className="story-restart" onClick={restart} data-testid="story-restart">
                <span className="nikud">הַתְחִילוּ מֵחָדָשׁ</span>
              </button>
            )}
          </div>
          <p
            className={`story-text nikud ${check.kind === 'tap' && !pageReady ? 'tap-mode' : ''}`}
            data-testid="story-text"
          >
            {words.map((w, i) => {
              const isTarget = check.kind === 'tap' && sameWord(w, check.word);
              const cls = [
                'word',
                hl === i ? 'hl' : '',
                pageReady && isTarget ? 'found' : '',
                wrong === `w${i}` ? 'wrong' : '',
              ]
                .filter(Boolean)
                .join(' ');
              if (check.kind === 'tap' && !pageReady) {
                return (
                  <button
                    key={i}
                    type="button"
                    className={cls}
                    onClick={() => onTapWord(i, w)}
                    data-testid={isTarget ? 'story-word-target' : 'story-word'}
                  >
                    {w}
                  </button>
                );
              }
              return (
                <span key={i} className={cls} data-testid={isTarget ? 'story-word-target' : 'story-word'}>
                  {w}
                </span>
              );
            })}
          </p>
          <div className="story-check" data-testid="story-check" data-kind={check.kind} data-ready={pageReady ? '1' : '0'}>
            {check.kind === 'tap' && !pageReady && (
              <p className="story-check-prompt nikud">
                <button
                  type="button"
                  className="story-q-speak"
                  onClick={() => speakPrompt(promptOf(check))}
                  data-testid="story-q-speak"
                  aria-label="הקשיבו לשאלה"
                >
                  <span aria-hidden>🔊</span>
                </button>
                <span>
                  לִחְצוּ עַל הַמִּלָּה <strong data-testid="story-check-target">{check.word}</strong>
                </span>
              </p>
            )}
            {check.kind === 'tap' && pageReady && (
              <p className="story-check-prompt ok nikud" data-testid="story-check-ok">
                ✓ יָפֶה!
              </p>
            )}
            {check.kind === 'ask' && (
              <>
                <p className="story-check-prompt nikud" data-testid="story-check-q">
                  {pageReady ? (
                    '✓ יָפֶה!'
                  ) : (
                    <>
                      <button
                        type="button"
                        className="story-q-speak"
                        onClick={() => speakPrompt(check.question)}
                        data-testid="story-q-speak"
                        aria-label="הקשיבו לשאלה"
                      >
                        <span aria-hidden>🔊</span>
                      </button>
                      <span>{check.question}</span>
                    </>
                  )}
                </p>
                {!pageReady && (
                  <div className="story-check-options">
                    {askOpts.map((o) => (
                      <button
                        key={o.text}
                        type="button"
                        className={`story-check-option nikud ${wrong === o.text ? 'wrong' : ''}`}
                        onClick={() => onAsk(o.correct, o.text)}
                        data-testid={o.correct ? 'story-check-correct' : 'story-check-option'}
                      >
                        {o.text}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <div className="story-controls" data-testid="story-controls">
        <button className="story-nav-btn" disabled={page === 0} onClick={() => go(page - 1)} aria-label="הקודם" data-testid="story-prev">
          <ArrowIcon />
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
          <ArrowIcon flip />
        </button>
      </div>
    </div>
  );
}
