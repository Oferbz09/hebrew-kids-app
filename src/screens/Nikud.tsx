import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { PracticeBadge } from '../components/PracticeBadge';
import { activeLetters } from '../lib/content';
import { BASE_LETTERS } from '../data/letters';
import { VOWELS, VOWEL_BY_ID } from '../data/nikud';
import { useAppState } from '../state/store';
import { syllable, syllableSpeech } from '../lib/hebrew';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';

export function Nikud() {
  const { settings } = useAppState();
  const letters = BASE_LETTERS.filter((l) => activeLetters().includes(l.id));
  const [letter, setLetter] = useState(letters.some((l) => l.id === 'ב') ? 'ב' : letters[0].id);
  const [heard, setHeard] = useState<string | null>(null);
  const selected = VOWELS.filter((v) => settings.vowels.includes(v.id));

  return (
    <div className="screen nikud-screen">
      <TopBar title={<span className="nikud">צְלִילִים וְנִקּוּד</span>} />
      <PracticeBadge />
      <p className="hint nikud" data-testid="nikud-hint">
        לַחֲצוּ עַל הַצְּלִיל כְּדֵי לִשְׁמֹעַ אוֹתוֹ.
      </p>
      <div className="letter-strip" role="listbox">
        {letters.map((l) => (
          <button
            key={l.id}
            className={`strip-letter ${l.id === letter ? 'on' : ''}`}
            onClick={() => {
              sfx.tap();
              setLetter(l.id);
              setHeard(null);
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
          const syl = syllable(letter, v.id);
          return (
            <button
              key={v.id}
              className={`syllable-card pop-in ${heard === v.id ? 'heard' : ''}`}
              style={{ ['--c' as string]: v.color }}
              onClick={() => {
                sfx.pop();
                setHeard(v.id);
                // play the syllable, then the vowel's name – audio only, no owl comment
                void speak(syl, { speechText: syllableSpeech(letter, v.id) }).then(() => speak(v.name));
              }}
              data-testid={`syl-${v.id}`}
              aria-label={`${syl}, ${v.name}`}
            >
              <span className="syl nikud">{syl}</span>
              {v.id === 'shuruk' && <span className="syl-alt nikud">{syllable(letter, 'shuruk', true)}</span>}
              <span
                className="syl-name nikud"
                onClick={(e) => {
                  e.stopPropagation();
                  sfx.tap();
                  setHeard(v.id);
                  void speak(VOWEL_BY_ID[v.id].name);
                }}
              >
                {v.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
