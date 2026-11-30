import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { NikudChips } from '../components/NikudChips';
import { BASE_LETTERS } from '../data/letters';
import { VOWELS, VOWEL_BY_ID } from '../data/nikud';
import { actions, nikudLevel, useAppState } from '../state/store';
import { syllable, syllableSpeech } from '../lib/hebrew';
import { speak } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { navigate } from '../lib/router';
import { owlPraise } from '../state/owl';

export function Nikud() {
  const { settings, progress } = useAppState();
  const [letter, setLetter] = useState('ב');
  const [taps, setTaps] = useState(0);
  const selected = VOWELS.filter((v) => settings.vowels.includes(v.id));

  return (
    <div className="screen">
      <TopBar title={<span className="nikud">צְלִילִים וְנִקּוּד</span>} />
      <NikudChips editable />
      <div className="letter-strip" role="listbox">
        {BASE_LETTERS.map((l) => (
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
      <div className="row center">
        <button className="big-btn green" onClick={() => navigate('games/bubbles')}>
          🫧 <span className="nikud">לְשַׂחֵק</span>
        </button>
      </div>
    </div>
  );
}
