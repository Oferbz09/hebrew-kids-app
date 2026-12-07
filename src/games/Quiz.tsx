import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { TopBar } from '../components/TopBar';
import { NikudChips } from '../components/NikudChips';
import { RoundComplete } from '../components/RoundComplete';
import { actions, useAppState } from '../state/store';
import type { VowelId } from '../data/nikud';
import { owlEncourage, owlSay } from '../state/owl';
import { sfx } from '../audio/sfx';
import { speak } from '../audio/speech';
import { burst } from '../lib/confetti';
import { navigate } from '../lib/router';
import { STARS_PER_ROUND } from '../config';

export interface QOption {
  id: string;
  content: ReactNode;
  correct: boolean;
  /** text spoken when a wrong option is tapped (optional) */
  say?: string;
  /** adds a small 🔊 on the option that speaks it WITHOUT choosing it */
  hear?: { text: string; speech?: string };
}
export interface Question {
  key: string;
  prompt: ReactNode;
  /** listening game: a large play-sound button instead of a picture */
  bigSpeaker?: boolean;
  /** Instruction or listening-game target, spoken automatically when the question appears. Never the hidden reading answer. */
  autoSay?: string;
  autoSpeech?: string;
  /** text available to the speaker button (listening games / instructions). Never the hidden reading answer. */
  promptSay?: string;
  /** spoken only when the 🔊 on the prompt is tapped (not automatically) */
  hearSay?: string;
  hearSpeech?: string;
  /** shown after a correct answer (e.g. the completed word) */
  solved?: ReactNode;
  solvedSay?: string;
  options: QOption[];
  vowels: Iterable<VowelId>;
  optionClass?: string;
  /** written form of the tested answer; must not appear in the prompt until solved */
  hiddenAnswer?: string;
  /** owl line after a correct answer (overrides the default for this game) */
  successSay?: string;
}

const QUIZ_SUCCESS: Record<string, string> = {
  picture: 'מָצָאת אֶת הַמִּלָּה!',
  letter: 'מָצָאת אֶת הָאוֹת!',
  nikud: 'מָצָאת אֶת הַנִּקּוּד!',
  sentence: 'מִלֵּאת אֶת הַמִּשְׁפָּט!',
};

interface Props {
  gameId: string;
  title: ReactNode;
  generate: (vowels: VowelId[]) => Question[];
}

/**
 * Generic multiple-choice round. No failing: a wrong choice gently fades out
 * and the child tries again. A round always ends with a celebration.
 */
export function Quiz({ gameId, title, generate }: Props) {
  const { settings } = useAppState();
  const vowelsKey = settings.vowels.join(',');
  const [seed, setSeed] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(() => generate(settings.vowels), [vowelsKey, seed]);
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<Set<string>>(new Set());
  const [solved, setSolved] = useState(false);
  const [done, setDone] = useState(false);
  const q = questions[i];

  const restart = useCallback(() => {
    setSeed((s) => s + 1);
    setI(0);
    setWrong(new Set());
    setSolved(false);
    setDone(false);
  }, []);

  useEffect(restart, [vowelsKey, restart]);

  useEffect(() => {
    if (q?.autoSay && !done) {
      const t = setTimeout(() => void speak(q.autoSay!, { speechText: q.autoSpeech }), 350);
      return () => clearTimeout(t);
    }
  }, [q, done]);

  if (done)
    return (
      <div className="screen">
        <TopBar title={title} back="games" />
        <RoundComplete stars={STARS_PER_ROUND} onAgain={restart} />
      </div>
    );
  if (!q)
    return (
      <div className="screen quiz">
        <TopBar title={title} back="games" />
        <p className="hint nikud" data-testid="quiz-empty">
          אֵין עֲדַיִן מַסְפִּיק מִלִּים עִם הַנִּקּוּד וְהָאוֹתִיּוֹת שֶׁנִּבְחֲרוּ.
        </p>
        <button className="big-btn" onClick={() => navigate('practice')}>🎯 מַה מִתְרַגְּלִים</button>
      </div>
    );

  const choose = (o: QOption, el: HTMLElement) => {
    if (solved || wrong.has(o.id)) return;
    if (o.correct) {
      setSolved(true);
      sfx.correct();
      const r = el.getBoundingClientRect();
      burst((r.left + r.width / 2) / window.innerWidth, (r.top + r.height / 2) / window.innerHeight);
      actions.addNikudXp(q.vowels, 1);
      const praise = q.successSay ?? QUIZ_SUCCESS[gameId] ?? 'נָכוֹן!';
      if (q.solvedSay) void speak(q.solvedSay).then(() => owlSay(praise, 'happy'));
      else owlSay(praise, 'happy');
      setTimeout(() => {
        if (i + 1 >= questions.length) {
          actions.addStars(STARS_PER_ROUND);
          actions.recordGame(gameId);
          setDone(true);
        } else {
          setI(i + 1);
          setWrong(new Set());
          setSolved(false);
        }
      }, 1900);
    } else {
      sfx.gentle();
      setWrong(new Set(wrong).add(o.id));
      owlEncourage();
    }
  };

  return (
    <div className="screen quiz">
      <TopBar
        title={title}
        back="games"
      />
      <NikudChips compact />
      <div className="progress-bar" aria-label="התקדמות">
        {questions.map((_, k) => (
          <span key={k} className={`pb-dot ${k < i || (k === i && solved) ? 'on' : ''} ${k === i ? 'cur' : ''}`} />
        ))}
      </div>
      <div className={`quiz-prompt pop-in ${q.bigSpeaker ? 'listen' : ''}`} key={q.key} data-testid="quiz-prompt" data-solved={solved ? "1" : "0"}>
        {q.bigSpeaker ? (
          <>
            <button
              type="button"
              className="big-speaker"
              onClick={() => void speak((q.hearSay ?? q.autoSay ?? q.promptSay)!, { speechText: q.autoSpeech ?? q.hearSpeech })}
              aria-label="השמע"
              data-testid="prompt-speaker"
            >
              <span aria-hidden>🔊</span>
            </button>
            {q.prompt}
          </>
        ) : (
          <>
            {solved && q.solved ? q.solved : q.prompt}
            {(q.autoSay || (solved && q.solvedSay) || q.promptSay || q.hearSay) && (
              <button
                className="icon-btn soft speak-btn"
                onClick={() => {
                  if (solved && q.solvedSay) void speak(q.solvedSay);
                  else void speak((q.hearSay ?? q.autoSay ?? q.promptSay)!, { speechText: q.autoSpeech ?? q.hearSpeech });
                }}
                aria-label="השמע"
                data-testid="prompt-speaker"
              >
                🔊
              </button>
            )}
          </>
        )}
      </div>
      <div className={`quiz-options ${q.optionClass ?? ''}`} key={`o${q.key}`}>
        {q.options.map((o) => (
          <div key={o.id} className={`option-wrap ${o.hear ? 'has-hear' : ''}`}>
            <button
              className={`option pop-in ${wrong.has(o.id) ? 'wrong' : ''} ${solved && o.correct ? 'right' : ''}`}
              onClick={(e) => {
                if (o.say && !o.correct) void speak(o.say);
                choose(o, e.currentTarget);
              }}
              data-testid="option"
              data-correct={o.correct ? '1' : '0'}
            >
              {o.content}
            </button>
            {o.hear && (
              <button
                className="opt-hear"
                aria-label="השמע"
                data-testid="option-speaker"
                onClick={() => {
                  sfx.tap();
                  void speak(o.hear!.text, { speechText: o.hear!.speech });
                }}
              >
                🔊
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
