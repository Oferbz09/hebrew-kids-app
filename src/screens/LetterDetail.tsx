import { useEffect, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { ArrowIcon } from '../components/ArrowIcon';
import { Tracer } from '../components/Tracer';
import { LETTERS, LETTER_BY_ID } from '../data/letters';
import { activeLetters } from '../lib/content';
import { fromFinal } from '../lib/hebrew';
import { navigate, peekPrevious } from '../lib/router';
import { actions } from '../state/store';
import { speak } from '../audio/speech';
import { phraseFirst } from '../state/owl';
import { burst } from '../lib/confetti';
import { sfx } from '../audio/sfx';

/** Letters the parent selected for practice, including matching finals. */
function practiceLetters() {
  const act = activeLetters();
  const shown = LETTERS.filter((l) => act.includes(l.id) || act.includes(fromFinal(l.id)));
  return shown.length ? shown : LETTERS;
}

export function LetterDetail({ id }: { id: string }) {
  const letter = LETTER_BY_ID[id] ?? LETTERS[0];
  const bank = practiceLetters();
  const list = bank.some((l) => l.id === letter.id) ? bank : [letter, ...bank];
  const idx = Math.max(0, list.findIndex((l) => l.id === letter.id));
  const [done, setDone] = useState<number | null>(null);
  const [mode, setMode] = useState<'learn' | 'trace'>('learn');
  // Remember where we entered from so Back returns to the map, not always the letter grid.
  const [backTo] = useState(() => (peekPrevious().split('/')[0] === 'map' ? 'map' : 'letters'));

  useEffect(() => {
    setDone(null);
    setMode('learn');
    const t = setTimeout(() => void speak(letter.name), 300);
    return () => clearTimeout(t);
  }, [letter]);

  const go = (d: number) => {
    const n = list[(idx + d + list.length) % list.length];
    navigate(`letters/${encodeURIComponent(n.id)}`);
  };

  return (
    <div className="screen letter-screen" data-testid="letter-detail">
      <TopBar title={<span className="nikud">{letter.name}</span>} back={backTo} />
      <div className="letter-detail">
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
            <button className="big-btn green" onClick={() => setMode('trace')} data-testid="tab-trace">
              ✍️ <span className="nikud">{phraseFirst('letsWrite')}</span>
            </button>
          </div>
        ) : (
          <div className="trace-wrap">
            <div className="trace-tools">
              <button className="hear-chip" onClick={() => void speak(letter.name)} data-testid="trace-speaker" aria-label="השמע">
                🔊 <span className="hear-chip-letter">{letter.id}</span> <span className="nikud">{letter.name}</span>
              </button>
              <button
                type="button"
                className="hear-chip"
                onClick={() => {
                  setMode('learn');
                  setDone(null);
                }}
                data-testid="tab-learn"
                aria-label="לחזור לשמיעה"
              >
                👀 <span className="nikud">לִשְׁמֹעַ</span>
              </button>
            </div>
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
                  <ArrowIcon flip /> <span className="nikud">הָאוֹת הַבָּאָה</span>
                </button>
              </div>
            )}
          </div>
        )}

        <div className="row nav-row" data-testid="letter-nav">
          <button className="icon-btn" onClick={() => go(-1)} aria-label="הקודמת" data-testid="prev-letter">
            <ArrowIcon />
          </button>
          <button className="icon-btn" onClick={() => go(1)} aria-label="הבאה" data-testid="next-letter">
            <ArrowIcon flip />
          </button>
        </div>
      </div>
    </div>
  );
}
