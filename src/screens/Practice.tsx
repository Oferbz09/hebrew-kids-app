import { TopBar } from '../components/TopBar';
import { NikudChips } from '../components/NikudChips';
import { ParentGate } from '../components/ParentGate';
import { BASE_LETTERS } from '../data/letters';
import { VOWELS } from '../data/nikud';
import { actions, useAppState } from '../state/store';
import { sfx } from '../audio/sfx';
import { wordsFor, storiesFor } from '../lib/content';

const ALL = BASE_LETTERS.map((l) => l.id);
/** A common first-grade teaching order (first letters taught). */
const FIRST_LETTERS = ['ב', 'ד', 'ה', 'ו', 'ל', 'מ', 'ש', 'ת', 'א', 'נ'];

export const LETTER_PRESETS = [
  { id: 'all', label: 'כל האותיות', letters: ALL },
  { id: 'first10', label: '10 ראשונות', letters: FIRST_LETTERS },
  { id: 'alef-yod', label: 'א–י', letters: ALL.slice(0, 10) },
  { id: 'kaf-tav', label: 'כ–ת', letters: ALL.slice(10) },
];
export const NIKUD_PRESETS = [
  { label: 'קמץ + פתח', vowels: ['kamatz', 'patach'] as const },
  { label: '+ חיריק', vowels: ['kamatz', 'patach', 'hirik'] as const },
  { label: '+ חולם, שורוק', vowels: ['kamatz', 'patach', 'hirik', 'holam', 'shuruk'] as const },
  { label: '+ צירי, סגול', vowels: ['kamatz', 'patach', 'hirik', 'holam', 'shuruk', 'tsere', 'segol'] as const },
  { label: 'הכול', vowels: VOWELS.map((v) => v.id) },
];

/**
 * "What do we practice" – the single place that chooses the active letters and nikud.
 * Every learning screen, game and story filter reads only these settings.
 */
export function PracticeSetup({ embedded = false }: { embedded?: boolean }) {
  const { settings } = useAppState();
  const toggle = (l: string) => {
    const on = settings.letters.includes(l);
    if (on && settings.letters.length <= 2) return; // keep at least 2
    sfx.tap();
    actions.updateSettings({ letters: on ? settings.letters.filter((x) => x !== l) : ALL.filter((x) => x === l || settings.letters.includes(x)) });
  };
  const nWords = wordsFor(settings.vowels, 0).length;
  const nStories = storiesFor(settings.vowels).exact.length;
  return (
    <div className={embedded ? '' : 'practice-setup'}>
      <section className="panel">
        <h2>ניקוד וצלילים</h2>
        <p className="muted">כל התרגילים, המשחקים והסיפורים משתמשים רק בניקוד שנבחר (לפחות אחד).</p>
        <NikudChips editable />
        <div className="row presets">
          {NIKUD_PRESETS.map((p) => (
            <button key={p.label} className="small-btn" onClick={() => actions.updateSettings({ vowels: [...p.vowels] })}>
              {p.label}
            </button>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>אותיות</h2>
        <p className="muted">המשחקים (בועות, תפיסה, הברות) משתמשים רק באותיות שנבחרו; מילים וסיפורים מעדיפים מילים מהאותיות האלה (לפחות 2).</p>
        <div className="letter-toggle-grid" data-testid="letter-toggles">
          {ALL.map((l) => (
            <button key={l} className={`letter-toggle ${settings.letters.includes(l) ? 'on' : ''}`} onClick={() => toggle(l)} aria-pressed={settings.letters.includes(l)} data-letter={l}>
              {l}
            </button>
          ))}
        </div>
        <div className="row presets">
          {LETTER_PRESETS.map((p) => (
            <button key={p.label} className="small-btn" onClick={() => actions.updateSettings({ letters: [...p.letters] })} data-testid={`letters-preset-${p.id}`}>
              {p.label}
            </button>
          ))}
        </div>
      </section>
      <p className="muted center-text" data-testid="practice-summary">
        עם הבחירה הזאת: {nWords} מילים מתאימות בדיוק, {nStories} סיפורים עם הניקוד הזה בלבד.
      </p>
    </div>
  );
}

export function Practice() {
  return (
    <ParentGate title="מה מתרגלים">
      <div className="screen parent">
        <TopBar title="🎯 מה מתרגלים" back="__history" />
        <PracticeSetup />
      </div>
    </ParentGate>
  );
}
