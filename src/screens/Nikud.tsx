import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { PracticeBadge } from '../components/PracticeBadge';
import { activeLetters } from '../lib/content';
import { BASE_LETTERS } from '../data/letters';
import { VOWELS, VOWEL_BY_ID } from '../data/nikud';
import { actions, nikudLevel, useAppState } from '../state/store';
import { syllable, syllableSpeech } from '../lib/hebrew';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { owlPraise } from '../state/owl';

export function Nikud() {
  const { settings, progress } = useAppState();
  const letters = BASE_LETTERS.filter((l) => activeLetters().includes(l.id));
  const [letter, setLetter] = useState(letters.some((l) => l.id === 'ב') ? 'ב' : letters[0].id);
  const [taps, setTaps] = useState(0);
  const selected = VOWELS.filter((v) => settings.vowels.includes(v.id));

  return (
    <div className="screen">
      <TopBar title={<span className="nikud">צְלִילִים וְנִקּוּד</span>} />
      <PracticeBadge />
      <div className="letter-strip" role="listbox">
        {letters.map((l) => (
          <button
            key={l.id}
            className={`strip-letter ${l.id === letter ? 'on' : ''}`}
            onClick={() => {
              sfx.tap();
              setLetter(l.id);
              void speak(l.name);
            }}
            data-testid={`strip-${l.id}`}
          >
            {l.id}
          </button>
        ))}
      </div>
      <div className="syllable-grid">
        {selected.map((v) => {
          const lvl = nikudLevel(progress.nikudXp[v.id]);
          return (
            <button
              key={v.id}
              className="syllable-card pop-in"
              style={{ ['--c' as string]: v.color }}
              onClick={() => {
                sfx.pop();
                void speak(syllable(letter, v.id), { speechText: syllableSpeech(letter, v.id) });
                actions.addNikudXp([v.id], 0.25);
                const n = taps + 1;
                setTaps(n);
                if (n % 8 === 0) owlPraise();
              }}
              data-testid={`syl-${v.id}`}
            >
              <span className="syl nikud">{syllable(letter, v.id)}</span>
              {v.id === 'shuruk' && <span className="syl-alt nikud">{syllable(letter, 'shuruk', true)}</span>}
              <span
                className="syl-name nikud"
                onClick={(e) => {
                  e.stopPropagation();
                  void speak(VOWEL_BY_ID[v.id].name);
                }}
              >
                {v.name}
              </span>
              <span className="mini-stars">{'★'.repeat(lvl)}{'☆'.repeat(3 - lvl)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
