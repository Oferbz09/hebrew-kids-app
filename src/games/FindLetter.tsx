import { useCallback, useEffect, useMemo, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { NikudChips } from '../components/NikudChips';
import { RoundComplete } from '../components/RoundComplete';
import { actions, useAppState } from '../state/store';
import { wordsFor, activeLetters } from '../lib/content';
import { clusters, fromFinal, isHebLetter, pick, shuffle, stripNikud } from '../lib/hebrew';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { owlEncourage, owlSay } from '../state/owl';
import { burst } from '../lib/confetti';
import { DIFFICULTY, STARS_PER_ROUND } from '../config';
import { childLevel } from '../state/store';
import { LETTER_BY_ID } from '../data/letters';

interface Round {
  word: string;
  emoji: string;
  target: string;
  name: string;
  parts: { text: string; base: string; ok: boolean }[];
}

function deal(vowels: string[]): Round[] {
  const n = DIFFICULTY[childLevel()].quizLength;
  const act = new Set(activeLetters());
  const pool = wordsFor(vowels as never).filter((w) => stripNikud(w.word).length >= 2);
  const out: Round[] = [];
  for (const w of shuffle(pool)) {
    if (out.length >= n) break;
    const parts = clusters(w.word)
      .filter((c) => isHebLetter(c.base))
      .map((c) => ({ text: c.text, base: c.base, ok: false }));
    const cands = [...new Set(parts.map((p) => p.base))].filter((b) => act.has(fromFinal(b)));
    if (cands.length < 1 || parts.length < 2) continue;
    const target = pick(cands);
    const name = LETTER_BY_ID[fromFinal(target)]?.name ?? target;
    out.push({
      word: w.word,
      emoji: w.emoji,
      target,
      name,
      parts: parts.map((p) => ({ ...p, ok: p.base === target })),
    });
  }
  return out;
}

export function FindLetter() {
  const { settings } = useAppState();
  const vowelsKey = settings.vowels.join(',');
  const [seed, setSeed] = useState(0);
  const rounds = useMemo(() => deal(settings.vowels), [vowelsKey, seed]);
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<Set<number>>(new Set());
  const [solved, setSolved] = useState(false);
  const [done, setDone] = useState(false);
  const r = rounds[i];

  const restart = useCallback(() => {
    setSeed((s) => s + 1);
    setI(0);
    setWrong(new Set());
    setSolved(false);
    setDone(false);
  }, []);

  useEffect(restart, [vowelsKey, restart]);

  useEffect(() => {
    if (!r || done) return;
    const line = `הַקִּישׁוּ עַל הָאוֹת ${r.name}`;
    const t = setTimeout(() => void speak(line), 350);
    return () => clearTimeout(t);
  }, [r, done]);

  if (done)
    return (
      <div className="screen">
        <TopBar title={<span className="nikud">מְחַפְּשִׂים אוֹת</span>} back="games" />
        <RoundComplete stars={STARS_PER_ROUND} onAgain={restart} />
      </div>
    );

  if (!r)
    return (
      <div className="screen quiz">
        <TopBar title={<span className="nikud">מְחַפְּשִׂים אוֹת</span>} back="games" />
        <p className="hint nikud" data-testid="quiz-empty">
          אֵין עֲדַיִן מַסְפִּיק מִלִּים עִם הַנִּקּוּד וְהָאוֹתִיּוֹת שֶׁנִּבְחֲרוּ.
        </p>
      </div>
    );

  const choose = (ok: boolean, idx: number, el: HTMLElement) => {
    if (solved || wrong.has(idx)) return;
    if (ok) {
      setSolved(true);
      sfx.correct();
      const box = el.getBoundingClientRect();
      burst((box.left + box.width / 2) / window.innerWidth, (box.top + box.height / 2) / window.innerHeight);
      actions.addNikudXp(settings.vowels, 1);
      void speak(r.word).then(() => owlSay('מָצָאת אֶת הָאוֹת!', 'happy'));
      setTimeout(() => {
        if (i + 1 >= rounds.length) {
          actions.addStars(STARS_PER_ROUND);
          actions.recordGame('find');
          setDone(true);
        } else {
          setI(i + 1);
          setWrong(new Set());
          setSolved(false);
        }
      }, 1900);
    } else {
      sfx.gentle();
      setWrong(new Set(wrong).add(idx));
      owlEncourage();
    }
  };

  return (
    <div className="screen quiz find-game">
      <TopBar
        title={<span className="nikud">מְחַפְּשִׂים אוֹת</span>}
        back="games"
        right={
          <button className="icon-btn soft" onClick={restart} aria-label="מחדש" data-testid="restart">
            🔄
          </button>
        }
      />
      <NikudChips compact />
      <div className="progress-bar">
        {rounds.map((_, k) => (
          <span key={k} className={`pb-dot ${k < i || (k === i && solved) ? 'on' : ''} ${k === i ? 'cur' : ''}`} />
        ))}
      </div>
      <div className="quiz-prompt pop-in" data-testid="quiz-prompt">
        <span className="quiz-emoji">{r.emoji}</span>
        <span className="quiz-prompt-text nikud" data-testid="find-prompt">
          הַקִּישׁוּ עַל הָאוֹת <strong className="find-target">{r.target}</strong>
        </span>
        <button
          type="button"
          className="icon-btn soft speak-btn"
          onClick={() => void speak(`הַקִּישׁוּ עַל הָאוֹת ${r.name}`)}
          aria-label="השמע"
          data-testid="prompt-speaker"
        >
          🔊
        </button>
      </div>
      <div className="find-letters" data-testid="find-letters">
        {r.parts.map((p, idx) => (
          <button
            key={idx}
            type="button"
            className={`option pop-in find-letter ${wrong.has(idx) ? 'wrong' : ''} ${solved && p.ok ? 'right' : ''}`}
            onClick={(e) => choose(p.ok, idx, e.currentTarget)}
            data-testid="option"
            data-correct={p.ok ? '1' : '0'}
          >
            <span className="opt-syl nikud">{p.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
