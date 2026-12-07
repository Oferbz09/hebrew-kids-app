import { FitText } from '../components/FitText';
import { useEffect, useMemo, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { LessonCta, LessonDots } from '../components/LessonChrome';
import { BASE_LETTERS } from '../data/letters';
import { VOWEL_BY_ID, VOWELS, type VowelId } from '../data/nikud';
import { activeLetters } from '../lib/content';
import { sample, shuffle, syllable, syllableSpeech } from '../lib/hebrew';
import { wordsWithNikud } from '../lib/lessons';
import { navigate, peekPrevious } from '../lib/router';
import { actions, useAppState } from '../state/store';
import { speak } from '../audio/speech';
import { burst } from '../lib/confetti';
import { sfx } from '../audio/sfx';
import { STARS_PER_LESSON } from '../config';

const STEPS = 5;

function isVowelId(id: string): id is VowelId {
  return VOWELS.some((v) => v.id === id);
}

export function NikudLesson({ id }: { id: string }) {
  const vowel = isVowelId(id) ? VOWEL_BY_ID[id] : null;
  const { settings, progress } = useAppState();
  const letters = BASE_LETTERS.filter((l) => activeLetters().includes(l.id));
  const [backTo] = useState(() => (peekPrevious().split('/')[0] === 'map' ? 'map' : 'nikud'));
  const allowed = !!(vowel && settings.vowels.includes(vowel.id));
  const already = !!(vowel && (progress.nikudLessons[vowel.id] ?? 0) > 0);
  const [step, setStep] = useState(0);
  const [unlocked, setUnlocked] = useState(already ? STEPS - 1 : 0);
  const [letter, setLetter] = useState(letters.some((l) => l.id === 'ב') ? 'ב' : letters[0]?.id ?? 'ב');
  const [built, setBuilt] = useState(already);
  const [listenI, setListenI] = useState(0);
  const [listenWrong, setListenWrong] = useState<Set<string>>(new Set());
  const [readI, setReadI] = useState(0);
  const [readDone, setReadDone] = useState(false);
  const [awarded, setAwarded] = useState(already);

  const vid = vowel?.id ?? 'kamatz';
  const listenQs = useMemo(() => {
    const ids = letters.map((l) => l.id);
    const targets = sample(ids, Math.min(3, ids.length));
    return targets.map((t) => {
      const distract = sample(ids.filter((x) => x !== t), Math.min(2, ids.length - 1));
      const opts = shuffle([t, ...distract]).map((l) => ({
        id: l,
        text: syllable(l, vid),
        speech: syllableSpeech(l, vid),
        correct: l === t,
      }));
      return { target: t, text: syllable(t, vid), speech: syllableSpeech(t, vid), options: opts };
    });
    // letters + vowel are stable for this lesson
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vid]);

  const readWords = useMemo(() => {
    const words = wordsWithNikud(vid, 3);
    if (words.length >= 2) return words;
    return letters.slice(0, 3).map((l) => ({
      word: syllable(l.id, vid),
      emoji: '🔊',
      category: 'things' as const,
      vowels: new Set<VowelId>([vid]),
      plain: l.id,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vid]);

  useEffect(() => {
    if (!vowel) return;
    const t = setTimeout(() => void speak(vowel.name), 300);
    return () => clearTimeout(t);
  }, [vowel]);

  const goStep = (i: number) => {
    if (i < 0 || i > unlocked) return;
    setStep(i);
    setListenWrong(new Set());
    setReadDone(false);
  };

  const demo = syllable(letter, vid);
  const demoSpeech = syllableSpeech(letter, vid);
  const soundText = syllable('א', vid);
  const soundSpeech = syllableSpeech('א', vid);

  const finish = () => {
    if (!awarded) {
      actions.recordNikudLesson(vid, STARS_PER_LESSON);
      actions.addNikudXp([vid], 8);
      actions.addStars(STARS_PER_LESSON);
      setAwarded(true);
      burst(0.5, 0.4);
      sfx.win();
    } else {
      sfx.tap();
    }
    setUnlocked(STEPS - 1);
    setStep(4);
  };

  const listenQ = listenQs[listenI];
  const listenDone = listenQs.length === 0 || listenI >= listenQs.length;

  useEffect(() => {
    if (step !== 2 || !listenQ || listenDone) return;
    const t = setTimeout(() => void speak(listenQ.text, { speechText: listenQ.speech }), 350);
    return () => clearTimeout(t);
  }, [step, listenQ, listenDone]);

  const onListen = (correct: boolean, id: string) => {
    if (listenWrong.has(id)) return;
    if (correct) {
      sfx.correct();
      setListenWrong(new Set());
      const next = listenI + 1;
      if (next >= listenQs.length) {
        setListenI(listenQs.length);
        setUnlocked((u) => Math.max(u, 3));
      } else setListenI(next);
    } else {
      sfx.gentle();
      setListenWrong(new Set(listenWrong).add(id));
    }
  };

  const onReadDone = () => {
    sfx.correct();
    const w = readWords[readI];
    if (w) void speak(w.word);
    setReadDone(true);
  };

  const nextRead = () => {
    const n = readI + 1;
    if (n >= readWords.length) {
      setUnlocked(STEPS - 1);
      finish();
    } else {
      setReadI(n);
      setReadDone(false);
      setUnlocked((u) => Math.max(u, 3));
    }
  };

  if (!vowel || !allowed) {
    return (
      <div className="screen nikud-screen">
        <TopBar title={<span className="nikud">נִקּוּד</span>} back="nikud" />
        <p className="hint nikud">הַנִּקּוּד הַזֶּה לֹא נִבְחַר לְתַרְגּוּל.</p>
        <button type="button" className="big-btn" onClick={() => navigate('nikud')}>
          חֲזָרָה
        </button>
      </div>
    );
  }

  return (
    <div className="screen nikud-screen lesson-screen" data-testid="nikud-lesson" data-vowel={vowel.id}>
      <TopBar title={<span className="nikud">{vowel.name}</span>} back={backTo} />
      <LessonDots total={STEPS} step={step} unlocked={unlocked} onPick={goStep} />

      {step === 0 && (
        <div className="learn-card pop-in" data-testid="nikud-meet">
          <button
            type="button"
            className="giant-letter nikud-giant"
            style={{ color: vowel.color }}
            onClick={() => void speak(vowel.name)}
            data-testid="nikud-mark"
          >
            <span className="nikud">{soundText}</span>
          </button>
          <div className="lesson-hear-row">
            <button type="button" className="hear-chip" onClick={() => void speak(vowel.name)} data-testid="nikud-hear-name">
              🔊 <span className="nikud">{vowel.name}</span>
            </button>
            <button
              type="button"
              className="hear-chip"
              onClick={() => void speak(soundText, { speechText: soundSpeech })}
              data-testid="nikud-hear-sound"
            >
              🔊 <span className="nikud">{soundText}</span>
            </button>
          </div>
          <LessonCta
            onNext={() => {
              setUnlocked((u) => Math.max(u, 1));
              setStep(1);
            }}
            nextLabel="הַבָּא"
          />
        </div>
      )}

      {step === 1 && (
        <div className="nikud-build" data-testid="nikud-build">
          <p className="lesson-prompt nikud">בַּחֲרוּ אוֹת, וְנִבְנֶה הֲבָרָה.</p>
          <div className="letter-strip" role="listbox">
            {letters.map((l) => (
              <button
                key={l.id}
                type="button"
                className={`strip-letter ${l.id === letter ? 'on' : ''}`}
                onClick={() => {
                  sfx.tap();
                  setLetter(l.id);
                  setBuilt(true);
                  setUnlocked((u) => Math.max(u, 2));
                  const text = syllable(l.id, vowel.id);
                  void speak(text, { speechText: syllableSpeech(l.id, vowel.id) });
                }}
                data-testid={`strip-${l.id}`}
              >
                {l.id}
              </button>
            ))}
          </div>
          <div className="build-eq nikud" data-testid="build-eq">
            <span className="build-part">{letter}</span>
            <span className="build-plus">+</span>
            <span className="build-part">{vowel.name}</span>
            <span className="build-plus">=</span>
            <button
              type="button"
              className="build-result"
              onClick={() => void speak(demo, { speechText: demoSpeech })}
              data-testid={`syl-${vowel.id}`}
            >
              {demo}
            </button>
          </div>
          <LessonCta
            onBack={() => goStep(0)}
            onNext={() => {
              setUnlocked((u) => Math.max(u, 2));
              setStep(2);
            }}
            nextLabel="הַבָּא"
            nextDisabled={!built}
          />
        </div>
      )}

      {step === 2 && (
        <div className="lesson-find" data-testid="nikud-listen">
          <p className="lesson-prompt nikud">מַה שָּׁמַעְתְּ?</p>
          {listenQ && !listenDone && (
            <button
              type="button"
              className="hear-chip big-hear"
              onClick={() => void speak(listenQ.text, { speechText: listenQ.speech })}
              data-testid="prompt-speaker"
            >
              🔊
            </button>
          )}
          {listenDone ? (
            <p className="hint nikud">יָפֶה! זִהִית אֶת הַהֲבָרוֹת.</p>
          ) : (
            <div className="quiz-options letters" data-testid="listen-options">
              {listenQ.options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`option ${listenWrong.has(o.id) ? 'wrong' : ''}`}
                  onClick={() => onListen(o.correct, o.id)}
                  data-testid="option"
                  data-correct={o.correct ? '1' : '0'}
                >
                  <span className="opt-syl nikud">{o.text}</span>
                </button>
              ))}
            </div>
          )}
          <LessonCta onBack={() => goStep(1)} onNext={() => { setUnlocked((u) => Math.max(u, 3)); setStep(3); }} nextLabel="הַבָּא" nextDisabled={!listenDone} />
        </div>
      )}

      {step === 3 && (
        <div className="lesson-read" data-testid="nikud-read">
          <p className="lesson-prompt nikud">קִרְאוּ אֶת הַמִּלָּה.</p>
          {readWords[readI] && (
            <>
              <div className="read-card">
                {readDone && <span className="quiz-emoji">{readWords[readI].emoji}</span>}
                <FitText className="quiz-word nikud" data-testid="read-word">
                  {readWords[readI].word}
                </FitText>
              </div>
              {!readDone ? (
                <button type="button" className="big-btn green" onClick={onReadDone} data-testid="read-done">
                  <span className="nikud">סִיַּמְתִּי</span>
                </button>
              ) : (
                <LessonCta onBack={() => goStep(2)} onNext={nextRead} nextLabel={readI + 1 >= readWords.length ? 'הַבָּא' : 'הַמִּלָּה הַבָּאָה'} />
              )}
            </>
          )}
        </div>
      )}

      {step === 4 && (
        <div className="lesson-complete pop-in" data-testid="lesson-complete">
          <div className="lesson-stamp" data-testid="nikud-stamp" style={{ color: vowel.color }} aria-hidden>
            <span className="lesson-stamp-letter nikud">{syllable('ב', vowel.id)}</span>
            <span className="lesson-stamp-mark">🏅</span>
          </div>
          <p className="celebrate-title nikud">כָּל הַכָּבוֹד!</p>
          <div className="big-stars">{'⭐'.repeat(STARS_PER_LESSON)}</div>
          <button type="button" className="big-btn green" onClick={() => navigate('nikud')}>
            <span className="nikud">חֲזָרָה לַנִּקּוּד</span>
          </button>
        </div>
      )}
    </div>
  );
}
