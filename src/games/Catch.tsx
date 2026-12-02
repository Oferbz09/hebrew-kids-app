import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { RoundComplete } from '../components/RoundComplete';
import { NikudChips } from '../components/NikudChips';
import { actions, useAppState } from '../state/store';
import { distractor, tokensFor, type Token, type TokenMode } from './pools';
import { pick } from '../lib/hebrew';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { owlEncourage, owlPraise } from '../state/owl';
import { DIFFICULTY, STARS_PER_ROUND } from '../config';
import { childLevel } from '../state/store';
import { ModeToggle } from './ModeToggle';

interface Drop {
  id: number;
  token: Token;
  x: number; // 0..100 (%)
  y: number; // 0..100 (%)
  speed: number; // % per second
}
const BASKET_W = 22; // % of width

/** Move the basket (drag anywhere) to catch the falling target letter/syllable. */
export function Catch() {
  const { settings } = useAppState();
  const diff = DIFFICULTY[childLevel()];
  const GOAL = diff.catchGoal;
  const [mode, setMode] = useState<TokenMode>('letters');
  const all = useMemo(() => tokensFor(mode, settings.vowels), [mode, settings.vowels]);
  const [target, setTarget] = useState<Token>(() => pick(all));
  const [drops, setDrops] = useState<Drop[]>([]);
  const [basket, setBasket] = useState(50);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [flash, setFlash] = useState<'good' | 'soft' | null>(null);
  const field = useRef<HTMLDivElement>(null);
  const dropsRef = useRef<Drop[]>([]);
  const st = useRef({ basket: 50, target, score: 0, last: 0, nextId: 1, lastSpawn: 0, lastEnc: 0 });
  st.current.basket = basket;
  st.current.target = target;

  const restart = useCallback(() => {
    const t = pick(all);
    setTarget(t);
    setDrops([]);
    dropsRef.current = [];
    setScore(0);
    st.current.score = 0;
    setDone(false);
    setTimeout(() => void speak(t.text, { speechText: t.speech }), 400);
  }, [all]);
  useEffect(restart, [restart]);

  useEffect(() => {
    if (done) return;
    let raf = 0;
    const loop = (ts: number) => {
      const s = st.current;
      const dt = s.last ? Math.min(0.05, (ts - s.last) / 1000) : 0;
      s.last = ts;
      let next = dropsRef.current.map((d) => ({ ...d, y: d.y + d.speed * dt }));
      const caught: Token[] = [];
      // catch detection: basket line at y≈86%
      next = next.filter((d) => {
        if (d.y >= 82 && d.y <= 92 && Math.abs(d.x - s.basket) < BASKET_W / 2) {
          caught.push(d.token);
          return false;
        }
        return d.y < 105;
      });
      if (ts - s.lastSpawn > 1300 && next.length < 4) {
        s.lastSpawn = ts;
        const hasT = next.some((d) => d.token.text === s.target.text);
        const token = !hasT || Math.random() < 0.35 ? s.target : distractor(s.target, all);
        next.push({ id: s.nextId++, token, x: 10 + Math.random() * 80, y: -8, speed: (13 + Math.random() * 6) * diff.catchSpeed });
      }
      dropsRef.current = next;
      setDrops(next);
      caught.forEach(onCatch);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, all]);

  const onCatch = (t: Token) => {
    const s = st.current;
    if (t.text === s.target.text) {
      sfx.correct();
      setFlash('good');
      if (t.vowel) actions.addNikudXp([t.vowel], 1);
      s.score += 1;
      setScore(s.score);
      if (s.score >= GOAL) {
        actions.addStars(STARS_PER_ROUND);
        actions.recordGame('catch');
        setTimeout(() => setDone(true), 400);
      } else if (s.score % 2 === 0) {
        const nt = pick(all.filter((x) => x.text !== s.target.text));
        s.target = nt;
        setTarget(nt);
        owlPraise();
        setTimeout(() => void speak(nt.text, { speechText: nt.speech }), 1300);
      }
    } else {
      sfx.gentle();
      setFlash('soft');
      if (Date.now() - s.lastEnc > 4000) {
        s.lastEnc = Date.now();
        owlEncourage();
      }
    }
    setTimeout(() => setFlash(null), 400);
  };

  const move = (e: React.PointerEvent) => {
    const r = field.current!.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    setBasket(Math.max(BASKET_W / 2, Math.min(100 - BASKET_W / 2, x)));
  };

  if (done)
    return (
      <div className="screen">
        <TopBar title="🧺" back="games" />
        <RoundComplete stars={STARS_PER_ROUND} onAgain={restart} />
      </div>
    );

  return (
    <div className="screen game-screen">
      <TopBar
        title={<span>🧺 {score}/{GOAL}</span>}
        back="games"
        right={
          <button className="icon-btn soft" onClick={restart} aria-label="מחדש" data-testid="restart">
            🔄
          </button>
        }
      />
      <div className="game-head">
        <ModeToggle mode={mode} onChange={setMode} />
        <button className="target-card nikud" onClick={() => void speak(target.text, { speechText: target.speech })} data-testid="catch-target">
          🔊 <span className="target-text">{target.text}</span>
        </button>
        {mode === 'syllables' && <NikudChips compact />}
      </div>
      <div
        className={`catch-field ${flash ?? ''}`}
        ref={field}
        onPointerMove={move}
        onPointerDown={move}
        data-testid="catch-field"
      >
        {drops.map((d) => (
          <div key={d.id} className="drop nikud" style={{ left: `${d.x}%`, top: `${d.y}%` }} data-text={d.token.text}>
            {d.token.text}
          </div>
        ))}
        <div className="basket" style={{ left: `${basket}%`, width: `${BASKET_W}%` }} data-testid="basket">
          🧺
        </div>
      </div>
    </div>
  );
}
