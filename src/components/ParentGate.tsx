import { useMemo, useState, type ReactNode } from 'react';
import { TopBar } from './TopBar';
import { shuffle } from '../lib/hebrew';
import { sfx } from '../audio/sfx';

let unlockedUntil = 0;
export const lockParentArea = () => (unlockedUntil = 0);

/**
 * A simple grown-up check before the parent area: solve an addition.
 * Stays unlocked for 10 minutes.
 */
export function ParentGate({ children, title = 'הורים' }: { children: ReactNode; title?: string }) {
  const [, force] = useState(0);
  const [wrong, setWrong] = useState(false);
  const q = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 7);
    const b = 5 + Math.floor(Math.random() * 8);
    const ans = a + b;
    const opts = shuffle([ans, ans + 1, ans - 2, ans + 3]);
    return { a, b, ans, opts };
  }, []);
  if (Date.now() < unlockedUntil) return <>{children}</>;
  return (
    <div className="screen">
      <TopBar title={title} />
      <div className="gate panel" data-testid="parent-gate">
        <h2>רק להורים 🙂</h2>
        <p className="muted">כדי להיכנס, פתרו את התרגיל:</p>
        <div className="gate-q" dir="ltr" data-testid="gate-question" data-answer={q.ans}>
          {q.a} + {q.b} = ?
        </div>
        <div className="gate-opts">
          {q.opts.map((o) => (
            <button
              key={o}
              className="big-btn"
              data-testid="gate-option"
              onClick={() => {
                if (o === q.ans) {
                  sfx.correct();
                  unlockedUntil = Date.now() + 10 * 60 * 1000;
                  force((n) => n + 1);
                } else {
                  sfx.gentle();
                  setWrong(true);
                }
              }}
            >
              {o}
            </button>
          ))}
        </div>
        {wrong && <p className="muted">נסו שוב</p>}
      </div>
    </div>
  );
}
