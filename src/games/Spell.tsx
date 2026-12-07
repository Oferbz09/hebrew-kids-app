import { useCallback, useEffect, useMemo, useState } from 'react';
import { FitText } from '../components/FitText';
import { TopBar } from '../components/TopBar';
import { NikudChips } from '../components/NikudChips';
import { RoundComplete } from '../components/RoundComplete';
import { actions, useAppState } from '../state/store';
import { wordsFor, activeLetters } from '../lib/content';
import { fromFinal, sample, shuffle, stripNikud, toFinal } from '../lib/hebrew';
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
  letters: string[];
  tiles: string[];
}

function deal(vowels: string[]): Round[] {
  const n = DIFFICULTY[childLevel()].quizLength;
  const act = activeLetters();
  const pool = wordsFor(vowels as never).filter((w) => {
    const p = stripNikud(w.word);
    return p.length >= 3 && p.length <= 5;
  });
  const chosen = shuffle(pool).slice(0, n);
  return chosen.map((w) => {
    const letters = [...stripNikud(w.word)];
    const bases = new Set(letters.map(fromFinal));
    const extra = sample(act.filter((l) => !bases.has(l)), 1);
    const distract = extra.map((l) => (letters[letters.length - 1] === toFinal(fromFinal(letters[letters.length - 1])) ? l : l));
    return { word: w.word, emoji: w.emoji, letters, tiles: shuffle([...letters, ...distract]) };
  });
}

export function Spell() {
  const { settings } = useAppState();
  const vowelsKey = settings.vowels.join(',');
  const [seed, setSeed] = useState(0);
  const rounds = useMemo(() => deal(settings.vowels), [vowelsKey, seed]);
  const [i, setI] = useState(0);
  const [built, setBuilt] = useState<string[]>([]);
  const [wrong, setWrong] = useState<Set<number>>(new Set());
  const [solved, setSolved] = useState(false);
  const [done, setDone] = useState(false);
  const r = rounds[i];

  const restart = useCallback(() => {
    setSeed((s) => s + 1);
    setI(0);
    setBuilt([]);
    setWrong(new Set());
    setSolved(false);
    setDone(false);
  }, []);

  useEffect(restart, [vowelsKey, restart]);

  if (done)
    return (
      <div className="screen">
        <TopBar title={<span className="nikud">בּוֹנִים מִלָּה</span>} back="games" />
        <RoundComplete stars={STARS_PER_ROUND} onAgain={restart} />
      </div>
    );

  if (!r)
    return (
      <div className="screen quiz">
        <TopBar title={<span className="nikud">בּוֹנִים מִלָּה</span>} back="games" />
        <p className="hint nikud" data-testid="quiz-empty">
          אֵין עֲדַיִן מַסְפִּיק מִלִּים עִם הַנִּקּוּד וְהָאוֹתִיּוֹת שֶׁנִּבְחֲרוּ.
        </p>
      </div>
    );

  const next = r.letters[built.length];
  const tap = (letter: string, idx: number, el: HTMLElement) => {
    if (solved || wrong.has(idx)) return;
    // a tile can be used only once; skip already-used indices via built tracking of tile indexes
    if (built.includes(`#${idx}`)) return;
    if (letter === next) {
      sfx.correct();
      const nextBuilt = [...built, `#${idx}`];
      setBuilt(nextBuilt);
      setWrong(new Set());
      if (nextBuilt.length === r.letters.length) {
        setSolved(true);
        const box = el.getBoundingClientRect();
        burst((box.left + box.width / 2) / window.innerWidth, (box.top + box.height / 2) / window.innerHeight);
        actions.addNikudXp(settings.vowels, 1);
        void speak(r.word).then(() => owlSay('בָּנִית אֶת הַמִּלָּה!', 'happy'));
        setTimeout(() => {
          if (i + 1 >= rounds.length) {
            actions.addStars(STARS_PER_ROUND);
            actions.recordGame('spell');
            setDone(true);
          } else {
            setI(i + 1);
            setBuilt([]);
            setWrong(new Set());
            setSolved(false);
          }
        }, 1900);
      }
    } else {
      sfx.gentle();
      setWrong(new Set(wrong).add(idx));
      owlEncourage();
    }
  };

  const used = new Set(built);
  const shown = built.map((k) => r.tiles[Number(k.slice(1))]);

  return (
    <div className="screen quiz spell-game">
      <TopBar
        title={<span className="nikud">בּוֹנִים מִלָּה</span>}
        back="games"
      />
      <NikudChips compact />
      <div className="progress-bar">
        {rounds.map((_, k) => (
          <span key={k} className={`pb-dot ${k < i || (k === i && solved) ? 'on' : ''} ${k === i ? 'cur' : ''}`} />
        ))}
      </div>
      <div className="quiz-prompt pop-in" data-testid="quiz-prompt" data-solved={solved ? '1' : '0'}>
        <span className="quiz-emoji huge" data-testid="spell-picture">{r.emoji}</span>
        {solved ? (
          <FitText className="quiz-word nikud">{r.word}</FitText>
        ) : (
          <span className="spell-slots" data-testid="spell-slots">
            {r.letters.map((_, k) => (
              <span key={k} className={`spell-slot ${k < shown.length ? 'filled' : ''}`}>
                {shown[k] ?? '—'}
              </span>
            ))}
          </span>
        )}
        {!solved && (
          <button
            type="button"
            className="spell-clear"
            disabled={built.length === 0}
            onClick={() => {
              sfx.tap();
              setBuilt([]);
              setWrong(new Set());
            }}
            data-testid="spell-clear"
          >
            <span className="nikud">נַקֵּה</span>
          </button>
        )}
      </div>
      <div className="spell-tiles" data-testid="spell-tiles">
        {r.tiles.map((l, idx) => (
          <button
            key={idx}
            type="button"
            className={`option pop-in spell-tile ${wrong.has(idx) ? 'wrong' : ''} ${used.has(`#${idx}`) ? 'used' : ''} ${solved && r.letters.includes(l) ? 'right' : ''}`}
            onClick={(e) => tap(l, idx, e.currentTarget)}
            disabled={used.has(`#${idx}`) || solved}
            data-testid="option"
            data-letter={l}
            data-correct={l === next && !used.has(`#${idx}`) ? '1' : '0'}
            aria-label={LETTER_BY_ID[fromFinal(l)]?.name ?? l}
          >
            <span className="opt-letter">{l}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
