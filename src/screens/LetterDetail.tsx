import { useEffect, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { Tracer } from '../components/Tracer';
import { LETTERS, LETTER_BY_ID } from '../data/letters';
import { navigate } from '../lib/router';
import { actions } from '../state/store';
import { speak } from '../audio/speech';
import { owlSay, phraseFirst } from '../state/owl';
import { burst } from '../lib/confetti';
import { sfx } from '../audio/sfx';

export function LetterDetail({ id }: { id: string }) {
  const letter = LETTER_BY_ID[id] ?? LETTERS[0];
  const idx = LETTERS.indexOf(letter);
  const [done, setDone] = useState<number | null>(null);
  const [mode, setMode] = useState<'learn' | 'trace'>('learn');

  useEffect(() => {
    setDone(null);
    setMode('learn');
    const t = setTimeout(() => void speak(letter.name), 300);
    return () => clearTimeout(t);
  }, [letter]);

  const go = (d: number) => {
    const n = LETTERS[(idx + d + LETTERS.length) % LETTERS.length];
    navigate(`letters/${encodeURIComponent(n.id)}`);
  };

  return (
    <div className="screen">
      <TopBar title={<span className="nikud">{letter.name}</span>} back="letters" />
      <div className="letter-detail">
        <div className="tabs">
          <button className={`tab ${mode === 'learn' ? 'on' : ''}`} onClick={() => setMode('learn')} data-testid="tab-learn">
            👀 🔊
          </button>
          <button
            className={`tab ${mode === 'trace' ? 'on' : ''}`}
            onClick={() => {
              setMode('trace');
              owlSay(phraseFirst('traceStart'), 'think');
            }}
            data-testid="tab-trace"
          >
            ✍️
          </button>
        </div>

        {mode === 'learn' ? (
          <div className="learn-card pop-in">
            <button className="giant-letter" onClick={() => void speak(letter.name)} data-testid="giant-letter">
              {letter.id}
            </button>
            <button className="big-btn" onClick={() => void speak(letter.name)}>
              🔊 <span className="nikud">{letter.name}</span>
            </button>
            <button
              className="example-card"
              onClick={() => {
                sfx.tap();
                void speak(letter.example.word);
              }}
            >
              <span className="example-emoji">{letter.example.emoji}</span>
              <span className="example-word nikud">{letter.example.word}</span>
            </button>
            <button className="big-btn green" onClick={() => setMode('trace')}>
              ✍️ <span className="nikud">{phraseFirst('letsWrite')}</span>
            </button>
          </div>
        ) : (
          <div className="trace-wrap">
            <button className="hear-chip" onClick={() => void speak(letter.name)} data-testid="trace-speaker" aria-label="השמע">
              🔊 <span className="hear-chip-letter">{letter.id}</span> <span className="nikud">{letter.name}</span>
            </button>
            <Tracer
              strokes={letter.strokes}
              onComplete={(stars) => {
                setDone(stars);
                actions.recordLetter(letter.id, stars);
                actions.addStars(stars);
                burst(0.5, 0.45);
                sfx.win();
              }}
            />
            {done !== null && (
              <div className="trace-done pop-in" data-testid="trace-done">
                <div className="big-stars">{'⭐'.repeat(done)}</div>
                <button className="big-btn green" onClick={() => go(1)}>
                  ⬅ <span className="nikud">הָאוֹת הַבָּאָה</span>
                </button>
              </div>
            )}
          </div>
        )}

        <div className="row nav-row">
          <button className="icon-btn" onClick={() => go(-1)} aria-label="הקודמת">
            ➜
          </button>
          <button className="icon-btn" onClick={() => go(1)} aria-label="הבאה" data-testid="next-letter">
            ⬅
          </button>
        </div>
      </div>
    </div>
  );
}
