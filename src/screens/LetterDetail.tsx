import { useEffect, useMemo, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { ArrowIcon } from '../components/ArrowIcon';
import { LessonCta, LessonDots } from '../components/LessonChrome';
import { Tracer } from '../components/Tracer';
import { LETTERS, LETTER_BY_ID } from '../data/letters';
import { activeLetters } from '../lib/content';
import { fromFinal, syllable, syllableSpeech } from '../lib/hebrew';
import { letterFindRounds } from '../lib/lessons';
import { navigate, peekPrevious } from '../lib/router';
import { actions, useAppState } from '../state/store';
import { speak } from '../audio/speech';
import { phraseFirst } from '../state/owl';
import { burst } from '../lib/confetti';
import { sfx } from '../audio/sfx';
import { STARS_PER_LESSON } from '../config';
import type { VowelId } from '../data/nikud';

const STEPS = 4;

/** Letters the parent selected for practice, including matching finals. */
function practiceLetters() {
  const act = activeLetters();
  const shown = LETTERS.filter((l) => act.includes(l.id) || act.includes(fromFinal(l.id)));
  return shown.length ? shown : LETTERS;
}

function letterSound(id: string, vowels: VowelId[]) {
  const base = fromFinal(id);
  const v = (vowels.includes('kamatz') ? 'kamatz' : vowels[0]) ?? 'kamatz';
  return { text: syllable(base, v), speech: syllableSpeech(base, v) };
}

export function LetterDetail({ id }: { id: string }) {
  const letter = LETTER_BY_ID[id] ?? LETTERS[0];
  const { settings, progress } = useAppState();
  const bank = practiceLetters();
  const list = bank.some((l) => l.id === letter.id) ? bank : [letter, ...bank];
  const idx = Math.max(0, list.findIndex((l) => l.id === letter.id));
  const already = (progress.letters[letter.id] ?? 0) > 0;
  const [step, setStep] = useState(0);
  const [unlocked, setUnlocked] = useState(already ? STEPS - 1 : 0);
  const [written, setWritten] = useState(already);
  const [findI, setFindI] = useState(0);
  const [wrong, setWrong] = useState<Set<number>>(new Set());
  const [awarded, setAwarded] = useState(already);
  const [backTo] = useState(() => (peekPrevious().split('/')[0] === 'map' ? 'map' : 'letters'));
  const finds = useMemo(() => letterFindRounds(letter.id, 4), [letter.id]);
  const sound = letterSound(letter.id, settings.vowels);

  useEffect(() => {
    const done = (progress.letters[letter.id] ?? 0) > 0;
    setStep(0);
    setUnlocked(done ? STEPS - 1 : 0);
    setWritten(done);
    setFindI(0);
    setWrong(new Set());
    setAwarded(done);
    const t = setTimeout(() => void speak(letter.name), 300);
    return () => clearTimeout(t);
    // progress is read at letter change only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letter]);

  const goLetter = (d: number) => {
    const n = list[(idx + d + list.length) % list.length];
    navigate(`letters/${encodeURIComponent(n.id)}`);
  };

  const goStep = (i: number) => {
    if (i < 0 || i > unlocked) return;
    setStep(i);
    setWrong(new Set());
  };

  const openWrite = () => {
    setUnlocked((u) => Math.max(u, 1));
    setStep(1);
  };

  const finishLesson = () => {
    if (!awarded) {
      actions.recordLetter(letter.id, STARS_PER_LESSON);
      actions.addStars(STARS_PER_LESSON);
      setAwarded(true);
      burst(0.5, 0.4);
      sfx.win();
    } else {
      sfx.tap();
    }
    setUnlocked(STEPS - 1);
    setStep(3);
  };

  const onFind = (ok: boolean, i: number) => {
    if (wrong.has(i)) return;
    if (ok) {
      sfx.correct();
      const next = findI + 1;
      setWrong(new Set());
      if (next >= finds.length) {
        setUnlocked(STEPS - 1);
        setFindI(finds.length);
      } else {
        setFindI(next);
      }
    } else {
      sfx.gentle();
      setWrong(new Set(wrong).add(i));
    }
  };

  const findDone = finds.length === 0 || findI >= finds.length;
  const current = finds[Math.min(findI, Math.max(0, finds.length - 1))];

  return (
    <div className="screen letter-screen lesson-screen" data-testid="letter-detail">
      <TopBar title={<span className="nikud">{letter.name}</span>} back={backTo} />
      <LessonDots total={STEPS} step={step} unlocked={unlocked} onPick={goStep} />

      <div className="letter-detail">
        {step === 0 && (
          <div className="learn-card pop-in" data-testid="lesson-meet">
            <button type="button" className="giant-letter" onClick={() => void speak(letter.name)} data-testid="giant-letter">
              {letter.id}
            </button>
            <div className="lesson-hear-row">
              <button type="button" className="hear-chip" onClick={() => void speak(letter.name)} data-testid="letter-hear-name">
                🔊 <span className="nikud">{letter.name}</span>
              </button>
              <button
                type="button"
                className="hear-chip"
                onClick={() => void speak(sound.text, { speechText: sound.speech })}
                data-testid="letter-hear-sound"
              >
                🔊 <span className="nikud">{sound.text}</span>
              </button>
            </div>
            <button
              type="button"
              className="example-card"
              onClick={() => {
                sfx.tap();
                void speak(letter.example.word);
              }}
            >
              <span className="example-emoji">{letter.example.emoji}</span>
              <span className="example-word nikud">{letter.example.word}</span>
            </button>
            <LessonCta onNext={openWrite} nextLabel={phraseFirst('letsWrite')} nextTestId="tab-trace" />
          </div>
        )}

        {step === 1 && (
          <div className="trace-wrap" data-testid="lesson-write">
            <div className="trace-tools">
              <button type="button" className="hear-chip" onClick={() => void speak(letter.name)} data-testid="trace-speaker" aria-label="השמע">
                🔊 <span className="hear-chip-letter">{letter.id}</span> <span className="nikud">{letter.name}</span>
              </button>
            </div>
            <Tracer
              key={letter.id}
              strokes={letter.strokes}
              onComplete={() => {
                setWritten(true);
                setUnlocked((u) => Math.max(u, 2));
                sfx.correct();
              }}
            />
            <LessonCta onBack={() => goStep(0)} onNext={() => { setUnlocked((u) => Math.max(u, 2)); setStep(2); }} nextLabel="הַבָּא" nextDisabled={!written} />
          </div>
        )}

        {step === 2 && (
          <div className="lesson-find" data-testid="lesson-find">
            <p className="lesson-prompt nikud">הַקִּישׁוּ עַל הָאוֹת {letter.id}</p>
            {finds.length === 0 ? (
              <p className="hint nikud">אֵין עֲדַיִן מִלִּים עִם הָאוֹת הַזֹּאת בַּבְּחִירָה.</p>
            ) : findDone ? (
              <p className="hint nikud">מְצָאת אֶת הָאוֹת בְּכָל הַמִּלִּים!</p>
            ) : current.kind === 'word' ? (
              <div className="find-letters" data-testid="find-letters">
                <span className="quiz-emoji">{current.emoji}</span>
                <div className="find-word-row">
                  {current.parts.map((p, i) => (
                    <button
                      key={`${current.word}-${i}`}
                      type="button"
                      className={`option find-letter ${wrong.has(i) ? 'wrong' : ''}`}
                      onClick={() => onFind(p.ok, i)}
                      data-testid="option"
                      data-correct={p.ok ? '1' : '0'}
                    >
                      <span className="opt-syl nikud">{p.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="find-letters" data-testid="find-letters">
                {current.options.map((l) => (
                  <button
                    key={l}
                    type="button"
                    className={`option find-letter ${wrong.has(l.charCodeAt(0)) ? 'wrong' : ''}`}
                    onClick={() => onFind(l === current.correct, l.charCodeAt(0))}
                    data-testid="option"
                    data-correct={l === current.correct ? '1' : '0'}
                  >
                    <span className="opt-letter">{l}</span>
                  </button>
                ))}
              </div>
            )}
            <p className="hint">{Math.min(findI + (findDone ? 0 : 1), finds.length)} / {finds.length}</p>
            <LessonCta onBack={() => goStep(1)} onNext={finishLesson} nextLabel="הַבָּא" nextDisabled={!findDone && finds.length > 0} />
          </div>
        )}

        {step === 3 && (
          <div className="lesson-complete pop-in" data-testid="lesson-complete">
            <div className="lesson-stamp" data-testid="letter-stamp" aria-hidden>
              <span className="lesson-stamp-letter">{letter.id}</span>
              <span className="lesson-stamp-mark">🏅</span>
            </div>
            <p className="celebrate-title nikud">כָּל הַכָּבוֹד!</p>
            <div className="big-stars">{'⭐'.repeat(STARS_PER_LESSON)}</div>
            <button type="button" className="big-btn green" onClick={() => goLetter(1)} data-testid="next-letter-lesson">
              <ArrowIcon flip /> <span className="nikud">הָאוֹת הַבָּאָה</span>
            </button>
          </div>
        )}

        {step === 0 && (
          <div className="row nav-row" data-testid="letter-nav">
            <button type="button" className="icon-btn" onClick={() => goLetter(-1)} aria-label="הקודמת" data-testid="prev-letter">
              <ArrowIcon />
            </button>
            <button type="button" className="icon-btn" onClick={() => goLetter(1)} aria-label="הבאה" data-testid="next-letter">
              <ArrowIcon flip />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
