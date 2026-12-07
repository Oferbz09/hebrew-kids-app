import { useCallback, useEffect, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { RoundComplete } from '../components/RoundComplete';
import { NikudChips } from '../components/NikudChips';
import { actions, useAppState } from '../state/store';
import { wordsFor, WORD_ENTRIES } from '../lib/content';
import { sample, shuffle } from '../lib/hebrew';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { owlEncourage, owlPraise } from '../state/owl';
import { burst } from '../lib/confetti';
import { DIFFICULTY, STARS_PER_ROUND } from '../config';
import { childLevel } from '../state/store';
import luluImg from '../assets/mascot-lulu.webp';

interface Card {
  id: number;
  pair: string;
  kind: 'word' | 'pic';
  word: string;
  emoji: string;
}

function deal(vowels: string[], PAIRS: number): Card[] {
  const ws = sample(
    wordsFor(vowels as never, PAIRS).filter((w, i, a) => a.findIndex((x) => x.emoji === w.emoji) === i),
    PAIRS,
  );
  let id = 0;
  return shuffle(
    ws.flatMap((w) => [
      { id: id++, pair: w.word, kind: 'word' as const, word: w.word, emoji: w.emoji },
      { id: id++, pair: w.word, kind: 'pic' as const, word: w.word, emoji: w.emoji },
    ]),
  );
}

export function Memory() {
  const { settings } = useAppState();
  const PAIRS = DIFFICULTY[childLevel()].memoryPairs;
  const [cards, setCards] = useState<Card[]>(() => deal(settings.vowels, PAIRS));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [misses, setMisses] = useState(0);
  const [done, setDone] = useState(false);

  const restart = useCallback(() => {
    setCards(deal(settings.vowels, PAIRS));
    setOpen([]);
    setMatched(new Set());
    setMisses(0);
    setDone(false);
  }, [settings.vowels, PAIRS]);
  useEffect(restart, [restart]);

  const flip = (c: Card, el: HTMLElement) => {
    if (open.length >= 2 || open.includes(c.id) || matched.has(c.pair)) return;
    sfx.flip();
    if (c.kind === 'word') void speak(c.word);
    const nextOpen = [...open, c.id];
    setOpen(nextOpen);
    if (nextOpen.length === 2) {
      const [a, b] = nextOpen.map((id) => cards.find((x) => x.id === id)!);
      if (a.pair === b.pair) {
        setTimeout(() => {
          sfx.correct();
          const r = el.getBoundingClientRect();
          burst((r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight);
          const m = new Set(matched).add(a.pair);
          setMatched(m);
          setOpen([]);
          actions.addNikudXp(WORD_ENTRIES.find((w) => w.word === a.word)?.vowels ?? [], 1);
          if (m.size === PAIRS) {
            actions.addStars(STARS_PER_ROUND);
            actions.recordGame('memory');
            setTimeout(() => setDone(true), 700);
          } else owlPraise();
        }, 450);
      } else {
        setTimeout(() => {
          setOpen([]);
          const n = misses + 1;
          setMisses(n);
          if (n % 3 === 0) owlEncourage();
        }, 1100);
      }
    }
  };

  if (done)
    return (
      <div className="screen">
        <TopBar title="🃏" back="games" />
        <RoundComplete stars={STARS_PER_ROUND} onAgain={restart} />
      </div>
    );

  return (
    <div className="screen game-screen">
      <TopBar
        title={<span>🃏 {matched.size}/{PAIRS}</span>}
        back="games"
        right={
          <button className="icon-btn soft" onClick={restart} aria-label="מחדש" data-testid="restart">
            🔄
          </button>
        }
      />
      <NikudChips compact />
      <div className="memory-grid" data-testid="memory-grid" data-n={cards.length}>
        {cards.map((c) => {
          const up = open.includes(c.id) || matched.has(c.pair);
          return (
            <button
              key={c.id}
              className={`mem-card ${up ? 'up' : ''} ${matched.has(c.pair) ? 'matched' : ''}`}
              onClick={(e) => flip(c, e.currentTarget)}
              data-testid="mem-card"
              data-pair={c.pair}
            >
              <span className="mem-inner">
                <span className="mem-back"><img src={luluImg} alt="" draggable={false} /></span>
                <span className="mem-front">
                  {c.kind === 'pic' ? <span className="mem-emoji">{c.emoji}</span> : <span className="mem-word nikud">{c.word}</span>}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
