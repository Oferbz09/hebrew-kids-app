import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { RoundComplete } from '../components/RoundComplete';
import { NikudChips } from '../components/NikudChips';
import { actions, useAppState } from '../state/store';
import { distractor, tokensFor, type Token, type TokenMode } from './pools';
import { pick } from '../lib/hebrew';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { burst } from '../lib/confetti';
import { owlEncourage, owlPraise, owlSay, phraseFirst } from '../state/owl';
import { DIFFICULTY, STARS_PER_ROUND } from '../config';
import { childLevel } from '../state/store';
import { ModeToggle } from './ModeToggle';

interface Bubble {
  id: number;
  token: Token;
  x: number;
  dur: number;
  size: number;
  hue: number;
  state: 'up' | 'pop' | 'wobble';
}
const PER_TARGET = 2;

export function BubblePop() {
  const { settings } = useAppState();
  const diff = DIFFICULTY[childLevel()];
  const GOAL = diff.bubbleGoal;
  const [mode, setMode] = useState<TokenMode>('syllables');
  const all = useMemo(() => tokensFor(mode, settings.vowels), [mode, settings.vowels]);
  const [target, setTarget] = useState<Token>(() => pick(all));
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [done, setDone] = useState(false);
  const nextId = useRef(1);
  const lastEncourage = useRef(0);

  const sayTarget = useCallback((t: Token) => void speak(t.text, { speechText: t.speech }), []);

  const restart = useCallback(() => {
    const t = pick(all);
    setTarget(t);
    setBubbles([]);
    setScore(0);
    setHits(0);
    setDone(false);
    setTimeout(() => sayTarget(t), 400);
  }, [all, sayTarget]);
  useEffect(restart, [restart]);

  // spawn bubbles
  useEffect(() => {
    if (done) return;
    const spawn = () =>
      setBubbles((bs) => {
        if (bs.filter((b) => b.state === 'up').length >= 7) return bs;
        const hasTarget = bs.some((b) => b.state === 'up' && b.token.text === target.text);
        const isTarget = !hasTarget || Math.random() < 0.3;
        const token = isTarget ? target : distractor(target, all);
        const used = bs.filter((b) => b.state === 'up').map((b) => b.x);
        let x = 6 + Math.random() * 74;
        for (let tries = 0; tries < 6 && used.some((u) => Math.abs(u - x) < 14); tries++) x = 6 + Math.random() * 74;
        return [
          ...bs,
          { id: nextId.current++, token, x, dur: (7 + Math.random() * 4) / diff.bubbleSpeed, size: 104 + Math.random() * 30, hue: Math.floor(Math.random() * 360), state: 'up' },
        ];
      });
    spawn();
    const iv = setInterval(spawn, 1100);
    return () => clearInterval(iv);
  }, [target, all, done, diff.bubbleSpeed]);

  const remove = (id: number) => setBubbles((bs) => bs.filter((b) => b.id !== id));

  const tap = (b: Bubble, el: HTMLElement) => {
    if (b.state !== 'up') return;
    if (b.token.text === target.text) {
      sfx.pop();
      const r = el.getBoundingClientRect();
      burst((r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight);
      setBubbles((bs) => bs.map((x) => (x.id === b.id ? { ...x, state: 'pop' } : x)));
      setTimeout(() => remove(b.id), 350);
      if (b.token.vowel) actions.addNikudXp([b.token.vowel], 1);
      const s = score + 1;
      setScore(s);
      if (s >= GOAL) {
        actions.addStars(STARS_PER_ROUND);
        actions.recordGame('bubbles');
        setTimeout(() => setDone(true), 500);
        return;
      }
      const h = hits + 1;
      if (h >= PER_TARGET) {
        const t = pick(all.filter((x) => x.text !== target.text));
        setHits(0);
        setTarget(t);
        owlPraise();
        setTimeout(() => sayTarget(t), 1300);
      } else {
        setHits(h);
        sfx.correct();
      }
    } else {
      sfx.gentle();
      void speak(b.token.text, { speechText: b.token.speech });
      setBubbles((bs) => bs.map((x) => (x.id === b.id ? { ...x, state: 'wobble' } : x)));
      setTimeout(() => setBubbles((bs) => bs.map((x) => (x.id === b.id ? { ...x, state: 'up' } : x))), 500);
      if (Date.now() - lastEncourage.current > 4000) {
        lastEncourage.current = Date.now();
        setTimeout(owlEncourage, 600);
      }
    }
  };

  if (done)
    return (
      <div className="screen">
        <TopBar title="🫧" back="games" />
        <RoundComplete stars={STARS_PER_ROUND} onAgain={restart} />
      </div>
    );

  return (
    <div className="screen game-screen">
      <TopBar
        title={<span>🫧 {score}/{GOAL}</span>}
        back="games"
        right={
          <button className="icon-btn soft" onClick={restart} aria-label="מחדש" data-testid="restart">
            🔄
          </button>
        }
      />
      <div className="game-head">
        <ModeToggle mode={mode} onChange={setMode} />
        <button
          className="target-card nikud"
          onClick={() => {
            sayTarget(target);
            owlSay(phraseFirst('findIt'), 'think', { speak: false });
          }}
          data-testid="bubble-target"
        >
          🔊 <span className="target-text">{target.text}</span>
        </button>
        {mode === 'syllables' && <NikudChips compact />}
      </div>
      <div className="bubble-field" data-testid="bubble-field">
        {bubbles.map((b) => (
          <button
            key={b.id}
            className={`bubble nikud ${b.state}`}
            style={{
              left: `${b.x}%`,
              width: b.size,
              height: b.size,
              animationDuration: `${b.dur}s`,
              ['--h' as string]: b.hue,
            }}
            onAnimationEnd={(e) => {
              if (e.animationName === 'rise') remove(b.id);
            }}
            onPointerDown={(e) => tap(b, e.currentTarget)}
            data-testid="bubble"
            data-text={b.token.text}
          >
            <span>{b.token.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
