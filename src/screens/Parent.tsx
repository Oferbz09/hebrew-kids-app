import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { NikudChips } from '../components/NikudChips';
import { actions, nikudLevel, useAppState } from '../state/store';
import { speak, speechStatus } from '../audio/speech';
import { LETTERS } from '../data/letters';
import { VOWELS } from '../data/nikud';
import { STORIES } from '../data/stories';
import { WORDS } from '../data/words';
import { MASCOT } from '../config';

/** Parent settings – plain (unvocalized) Hebrew for adults. */
export function Parent() {
  const { settings, progress } = useAppState();
  const [confirm, setConfirm] = useState(false);
  const [status, setStatus] = useState(speechStatus());
  const traced = Object.values(progress.letters).filter((s) => s > 0).length;

  return (
    <div className="screen parent">
      <TopBar title="הגדרות הורים" />
      <section className="panel">
        <h2>ניקוד לתרגול</h2>
        <p className="muted">כל התרגילים, המשחקים והסיפורים יתאימו את עצמם לניקוד שנבחר (לפחות אחד).</p>
        <NikudChips editable />
        <div className="row">
          <button className="small-btn" onClick={() => actions.updateSettings({ vowels: ['kamatz', 'patach'] })}>קמץ + פתח</button>
          <button className="small-btn" onClick={() => actions.updateSettings({ vowels: ['kamatz', 'patach', 'hirik'] })}>+ חיריק</button>
          <button className="small-btn" onClick={() => actions.updateSettings({ vowels: ['kamatz', 'patach', 'hirik', 'tsere', 'segol'] })}>+ צירי, סגול</button>
          <button className="small-btn" onClick={() => actions.updateSettings({ vowels: VOWELS.map((v) => v.id) })}>הכול</button>
        </div>
      </section>

      <section className="panel">
        <h2>קול ושמע</h2>
        <label className="setting">
          <span>{MASCOT.shortName.replace(/[\u0591-\u05C7]/g, '')} מדברת בקול</span>
          <input type="checkbox" checked={settings.owlSpeaks} onChange={(e) => actions.updateSettings({ owlSpeaks: e.target.checked })} />
        </label>
        <label className="setting">
          <span>צלילי משחק</span>
          <input type="checkbox" checked={settings.sfx} onChange={(e) => actions.updateSettings({ sfx: e.target.checked })} />
        </label>
        <label className="setting">
          <span>מהירות דיבור ({settings.speechRate.toFixed(2)})</span>
          <input type="range" min={0.5} max={1.3} step={0.05} value={settings.speechRate} onChange={(e) => actions.updateSettings({ speechRate: +e.target.value })} />
        </label>
        <div className="row">
          <button className="small-btn" onClick={() => { void speak('שָׁלוֹם! בּוֹאִי נִקְרָא יַחַד.'); setStatus(speechStatus()); }}>
            🔊 בדיקת קול
          </button>
        </div>
        <p className="muted" data-testid="tts-status">
          {!status.supported
            ? 'הדפדפן לא תומך בהקראה (Web Speech). המשחקים עובדים גם בלי קול.'
            : status.hebrewVoice
              ? `קול עברי זמין: ${status.hebrewVoice}`
              : 'לא נמצא קול עברי במכשיר. באנדרואיד: התקינו "Google Speech Services" ובחרו עברית; באייפד: הגדרות → נגישות → תוכן מוקרא → קולות → עברית.'}
        </p>
      </section>

      <section className="panel">
        <h2>התקדמות</h2>
        <ul className="stats">
          <li>כוכבים: {progress.stars}</li>
          <li>מדבקות: {progress.stickers}</li>
          <li>אותיות שנכתבו: {traced} / {LETTERS.length}</li>
          <li>סיפורים שנקראו: {progress.storiesRead.length} / {STORIES.length}</li>
          <li>סבבי משחק: {Object.values(progress.gamesPlayed).reduce((a, b) => a + b, 0)}</li>
          <li>
            רמות ניקוד:{' '}
            {VOWELS.map((v) => `${v.name.replace(/[\u0591-\u05C7]/g, '')} ${'★'.repeat(nikudLevel(progress.nikudXp[v.id]))}`).join(' · ')}
          </li>
        </ul>
        <p className="muted">מאגר: {STORIES.length} סיפורים, {WORDS.length} מילים, {LETTERS.length} אותיות.</p>
        {!confirm ? (
          <button className="small-btn danger" onClick={() => setConfirm(true)} data-testid="reset">איפוס התקדמות</button>
        ) : (
          <div className="row">
            <span>בטוחים? כל הכוכבים והמדבקות יימחקו.</span>
            <button className="small-btn danger" onClick={() => { actions.resetProgress(); setConfirm(false); }} data-testid="reset-confirm">כן, לאפס</button>
            <button className="small-btn" onClick={() => setConfirm(false)}>ביטול</button>
          </div>
        )}
      </section>
    </div>
  );
}
