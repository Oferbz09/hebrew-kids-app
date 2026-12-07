import { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { Mascot } from '../components/Mascot';
import { NikudChips } from '../components/NikudChips';
import { actions, useAppState } from '../state/store';
import { speak, stopSpeaking } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { navigate } from '../lib/router';
import { buildTeachSession, TEACH_ROUNDS, type Reading, type TeachRound } from '../lib/teach';
import type { OwlMood } from '../state/owl';

type Phase = 'intro' | 'judge' | 'pick' | 'react' | 'done';

const PRAISE_TAUGHT = ['תּוֹדָה! עַכְשָׁו אֲנִי יוֹדַעַת!', 'אֵיזֶה יֹפִי, לִמַּדְתְּ אוֹתִי!', 'תּוֹדָה שֶׁעָזַרְתְּ לִי!'];
const PRAISE_RIGHT = ['תּוֹדָה! קָרָאתִי נָכוֹן!', 'יֵשׁ! אֲנִי יוֹדַעַת לִקְרֹא אֶת זֶה!'];
const pickOne = (a: string[]) => a[Math.floor(Math.random() * a.length)];

/** Count text in feminine form: "לִמַּדְתְּ אוֹתִי 7 מִלִּים" */
export function taughtLabel(n: number): string {
  if (n === 0) return 'עוֹד לֹא לִמַּדְתְּ אוֹתִי מִלִּים';
  if (n === 1) return 'לִמַּדְתְּ אוֹתִי מִלָּה אַחַת';
  return `לִמַּדְתְּ אוֹתִי ${n} מִלִּים`;
}

export function TeachLulu() {
  const { settings, progress } = useAppState();
  const [session, setSession] = useState<TeachRound[]>(() => buildTeachSession(settings.vowels, settings.letters));
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [mood, setMood] = useState<OwlMood>('idle');
  const [bubble, setBubble] = useState<string>('שָׁלוֹם! אֲנִי עוֹד לֹא יוֹדַעַת לִקְרֹא. תְּלַמְּדִי אוֹתִי?');
  const [taughtNow, setTaughtNow] = useState<string[]>([]);
  const [anim, setAnim] = useState(0);
  const timers = useRef<number[]>([]);
  /** invalidates stale "after speaking" callbacks */
  const turn = useRef(0);
  const round = session[i];

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  useEffect(() => () => stopSpeaking(), []);

  const say = useCallback((text: string, m: OwlMood) => {
    turn.current++;
    setBubble(text);
    setMood(m);
    setAnim((a) => a + 1);
    void speak(text);
  }, []);

  // Lulu reads the target aloud (her attempt) when a round starts.
  const readAttempt = useCallback((r: TeachRound) => {
    setPhase('judge');
    setMood('think');
    setBubble('אֲנִי קוֹרֵאת...');
    setAnim((a) => a + 1);
    const my = ++turn.current;
    void speak(r.lulu.speech).then(() => {
      if (turn.current === my) setBubble('קָרָאתִי נָכוֹן?');
    });
  }, []);

  const start = () => {
    sfx.tap();
    if (!session.length) return;
    readAttempt(session[0]);
  };

  const finish = (taught: string[]) => {
    const fresh = actions.recordTaught(taught);
    if (fresh > 0) actions.addStars(fresh);
    setPhase('done');
    say('תּוֹדָה רַבָּה! לָמַדְתִּי הֲמוֹן!', 'happy');
  };

  const next = (taught: string[]) => {
    if (i + 1 >= session.length) {
      finish(taught);
      return;
    }
    const n = i + 1;
    setI(n);
    readAttempt(session[n]);
  };

  const markTaught = (): string[] => {
    const t = taughtNow.includes(round.key) ? taughtNow : [...taughtNow, round.key];
    setTaughtNow(t);
    return t;
  };

  const onJudge = (saidCorrect: boolean) => {
    if (phase !== 'judge') return;
    if (!saidCorrect && !round.luluCorrect) {
      sfx.correct();
      setPhase('pick');
      say('אוֹי, טָעִיתִי! אֵיךְ קוֹרְאִים אֶת זֶה?', 'confused');
      return;
    }
    if (saidCorrect === round.luluCorrect) {
      sfx.correct();
      const t = markTaught();
      setPhase('react');
      say(round.luluCorrect ? pickOne(PRAISE_RIGHT) : 'אוֹי, טָעִיתִי! אֲבָל עַכְשָׁו אֲנִי יוֹדַעַת. תּוֹדָה!', 'happy');
      later(() => next(t), 2600);
    } else if (round.luluCorrect) {
      // Lulu read correctly but the child said "wrong": gently listen again, try again (no failure)
      sfx.gentle();
      say('בּוֹאִי נַקְשִׁיב שׁוּב?', 'encourage');
      later(() => void speak(round.lulu.speech), 1500);
    } else {
      // Lulu was wrong and the child said "correct": listen again
      sfx.gentle();
      say('רֶגַע, בּוֹאִי נַקְשִׁיב שׁוּב.', 'encourage');
      later(() => void speak(round.lulu.speech), 1500);
    }
  };

  // When Lulu made a mistake and the child noticed, offer the spoken readings.
  const onPick = (o: Reading) => {
    if (phase !== 'pick') return;
    if (o.text === round.correct.text) {
      sfx.correct();
      const t = markTaught();
      setPhase('react');
      say(pickOne(PRAISE_TAUGHT), 'happy');
      later(() => next(t), 2600);
    } else {
      sfx.gentle();
      void speak(o.speech);
      setMood('encourage');
      setBubble('נַקְשִׁיב לְעוֹד אֶחָד?');
    }
  };

  const again = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    const s = buildTeachSession(settings.vowels, settings.letters);
    setSession(s);
    setI(0);
    setTaughtNow([]);
    setPhase('intro');
    setMood('idle');
    setBubble('שָׁלוֹם! אֲנִי עוֹד לֹא יוֹדַעַת לִקְרֹא. תְּלַמְּדִי אוֹתִי?');
  };

  const notebook = progress.taught?.length ?? 0;

  return (
    <div className="screen teach-screen" data-testid="teach-screen" data-phase={phase} data-lulu={round ? (round.luluCorrect ? "correct" : "wrong") : ""} data-round={i}>
      <TopBar title={<span className="nikud">לַמְּדִי אֶת לוּלוּ</span>} back="" />
      <NikudChips compact />

      {phase === 'done' ? (
        <div className="teach-done pop-in" data-testid="teach-done">
          <Mascot mood="happy" size={150} animKey={anim} />
          <p className="teach-bubble nikud">{bubble}</p>
          <p className="teach-notebook nikud" data-testid="teach-notebook">📖 {taughtLabel(notebook)}</p>
          <div className="teach-actions">
            <button className="big-btn green" onClick={again} data-testid="teach-again">
              <span className="nikud">עוֹד פַּעַם</span>
            </button>
            <button className="big-btn" onClick={() => navigate('')} data-testid="teach-home">
              <span className="nikud">הַבַּיְתָה</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="teach-progress nikud" dir="ltr" data-testid="teach-progress">
            {Math.min(i + 1, TEACH_ROUNDS)} / {session.length || TEACH_ROUNDS}
          </div>
          <div className="teach-stage">
            <div className="teach-lulu">
              <Mascot mood={mood} size={104} animKey={anim} />
              <div className="teach-bubble nikud" data-testid="teach-bubble" role="status">
                {bubble}
              </div>
            </div>

            {phase !== 'intro' && round && (
              <div className="teach-target pop-in" data-testid="teach-target" key={round.key}>
                {round.emoji && <span className="teach-emoji" aria-hidden>{round.emoji}</span>}
                <span className="teach-word nikud" data-testid="teach-word">{round.target}</span>
              </div>
            )}
          </div>

          {phase === 'intro' && (
            <div className="teach-actions">
              <button className="big-btn green" onClick={start} data-testid="teach-start">
                <span className="nikud">בּוֹאִי נַתְחִיל!</span>
              </button>
            </div>
          )}

          {phase === 'judge' && (
            <div className="teach-actions" data-testid="teach-judge">
              <button className="big-btn green teach-judge-btn" onClick={() => onJudge(true)} data-testid="teach-correct">
                <span className="nikud">נָכוֹן!</span>
              </button>
              <button className="big-btn pink teach-judge-btn" onClick={() => onJudge(false)} data-testid="teach-wrong">
                <span className="nikud">לֹא נָכוֹן</span>
              </button>
            </div>
          )}

          {phase === 'pick' && round && (
            <div className="teach-options" data-testid="teach-options">
              {round.options.map((o, k) => (
                <button
                  key={o.text}
                  type="button"
                  className="teach-option"
                  onClick={() => onPick(o)}
                  aria-label={`אפשרות ${k + 1}`}
                  data-testid="teach-option"
                  data-correct={o.text === round.correct.text ? '1' : '0'}
                >
                  <span aria-hidden>🔊</span>
                </button>
              ))}
            </div>
          )}

          <p className="teach-notebook small nikud" data-testid="teach-notebook">📖 {taughtLabel(notebook)}</p>
        </>
      )}
    </div>
  );
}

