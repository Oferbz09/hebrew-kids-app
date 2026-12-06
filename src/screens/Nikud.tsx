import { TopBar } from '../components/TopBar';
import { PracticeBadge } from '../components/PracticeBadge';
import { VOWELS } from '../data/nikud';
import { useAppState } from '../state/store';
import { syllable } from '../lib/hebrew';
import { navigate } from '../lib/router';
import { sfx } from '../audio/sfx';

/** List of the parent's selected nikud, each opening a short lesson. */
export function Nikud() {
  const { settings, progress } = useAppState();
  const selected = VOWELS.filter((v) => settings.vowels.includes(v.id));

  return (
    <div className="screen nikud-screen" data-testid="nikud-list">
      <TopBar title={<span className="nikud">צְלִילִים וְנִקּוּד</span>} />
      <PracticeBadge />
      <p className="hint nikud" data-testid="nikud-hint">
        לַחֲצוּ עַל הַנִּקּוּד כְּדֵי לְהַתְחִיל שִׁעוּר.
      </p>
      <div className="nikud-lesson-grid">
        {selected.map((v) => {
          const stars = progress.nikudLessons[v.id] ?? 0;
          return (
            <button
              key={v.id}
              type="button"
              className={`nikud-card ${stars > 0 ? 'done' : ''}`}
              style={{ ['--c' as string]: v.color }}
              onClick={() => {
                sfx.tap();
                navigate(`nikud/${v.id}`);
              }}
              data-testid="nikud-card"
              data-vowel={v.id}
            >
              <span className="nikud-card-syl nikud">{syllable('ב', v.id)}</span>
              <span className="nikud-card-name nikud">{v.name}</span>
              <span className="node-stars nikud-card-stars" data-testid={`nikud-stars-${v.id}`}>
                {'★'.repeat(stars)}
                {'☆'.repeat(3 - stars)}
              </span>
              {stars > 0 && (
                <span className="nikud-card-stamp" aria-hidden>
                  🏅
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
