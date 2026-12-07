import { useState } from 'react';
import { TopBar } from '../components/TopBar';
import { ParentGate } from '../components/ParentGate';
import { PracticeBadge } from '../components/PracticeBadge';
import { Onboarding } from './Onboarding';
import { actions, ageLevel, childLevel, nikudLevel, useAppState, type Level } from '../state/store';
import { audioStatus, cacheAllAudio, speak, speechStatus } from '../audio/speech';
import { LETTERS } from '../data/letters';
import { VOWELS } from '../data/nikud';
import { STORIES } from '../data/stories';
import { WORDS } from '../data/words';
import { STICKERS, stickerNeed } from '../data/stickers';
import { STARS_PER_STICKER, STARS_PER_ROUND, STARS_PER_STORY } from '../config';
import { MASCOT } from '../config';
import { navigate } from '../lib/router';

const plain = (s: string) => s.replace(/[\u0591-\u05C7]/g, '');
const GENDER_LABEL = { girl: 'בת', boy: 'בן', neutral: 'ניטרלי' } as const;
const LEVEL_LABEL: Record<Level, string> = { 1: 'קל (גן–תחילת א׳)', 2: 'בינוני (כיתה א׳)', 3: 'מתקדם (כיתה ב׳+)' };

/** Parent settings – plain (unvocalized) Hebrew for adults, behind the parent gate. */
export function Parent() {
  return (
    <ParentGate title="הגדרות הורים">
      <ParentInner />
    </ParentGate>
  );
}

function ParentInner() {
  const state = useAppState();
  const { settings, progress, profile } = state;
  const [confirm, setConfirm] = useState(false);
  const [editProfile, setEditProfile] = useState(false);
  const [status, setStatus] = useState(speechStatus());
  const traced = Object.values(progress.letters).filter((s) => s > 0).length;
  const audio = audioStatus();
  const [offline, setOffline] = useState<string | null>(null);

  return (
    <div className="screen parent">
      <TopBar title="⚙️ הגדרות הורים" />

      <section className="panel" data-testid="profile-panel">
        <h2>פרופיל</h2>
        {editProfile ? (
          <Onboarding edit onDone={() => setEditProfile(false)} />
        ) : (
          <div className="row spread">
            <span data-testid="profile-summary">
              {profile.name || 'ללא שם'} · {GENDER_LABEL[profile.gender]} · גיל {profile.age}
            </span>
            <button className="small-btn" onClick={() => setEditProfile(true)} data-testid="edit-profile">עריכה</button>
          </div>
        )}
      </section>

      <section className="panel">
        <h2>מה מתרגלים</h2>
        <p className="muted">אותיות וניקוד פעילים – כל המשחקים, התרגילים והסיפורים משתמשים רק בהם.</p>
        <div className="row spread">
          <PracticeBadge />
          <button className="small-btn" onClick={() => navigate('practice')} data-testid="open-practice">שינוי</button>
        </div>
      </section>

      <section className="panel">
        <h2>רמת קושי</h2>
        <div className="choice-row">
          <button className={`choice small ${settings.difficulty === 'auto' ? 'on' : ''}`} onClick={() => actions.updateSettings({ difficulty: 'auto' })} data-testid="difficulty-auto">
            לפי גיל ({ageLevel(profile.age)})
          </button>
          {([1, 2, 3] as Level[]).map((l) => (
            <button key={l} className={`choice small ${settings.difficulty === l ? 'on' : ''}`} onClick={() => actions.updateSettings({ difficulty: l })} data-testid={`difficulty-${l}`}>
              {l}
            </button>
          ))}
        </div>
        <p className="muted">כרגע: {LEVEL_LABEL[childLevel(state)]}.</p>
      </section>

      <section className="panel">
        <h2>קול ושמע</h2>
        <label className="setting">
          <span>הקראה בקול (אותיות, מילים, סיפורים)</span>
          <input type="checkbox" checked={settings.voice} onChange={(e) => actions.updateSettings({ voice: e.target.checked })} data-testid="voice-toggle" />
        </label>
        <label className="setting">
          <span>{plain(MASCOT.shortName)} מדברת בקול</span>
          <input type="checkbox" checked={settings.owlSpeaks} onChange={(e) => actions.updateSettings({ owlSpeaks: e.target.checked })} />
        </label>
        <label className="setting">
          <span>צלילי משחק</span>
          <input type="checkbox" checked={settings.sfx} onChange={(e) => actions.updateSettings({ sfx: e.target.checked })} />
        </label>
        <label className="setting">
          <span>מהירות דיבור ({settings.speechRate < 0.8 ? 'איטי' : settings.speechRate > 1 ? 'מהיר' : 'רגיל'})</span>
          <input type="range" min={0.6} max={1.2} step={0.05} value={settings.speechRate} onChange={(e) => actions.updateSettings({ speechRate: +e.target.value })} />
        </label>
        <div className="row">
          <button className="small-btn" onClick={() => { void speak('שָׁלוֹם! בּוֹאוּ נִקְרָא יַחַד.'); setStatus(speechStatus()); }}>
            🔊 בדיקת קול
          </button>
          {audio.recordings > 0 && 'caches' in window && location.protocol !== 'file:' && (
            <button
              className="small-btn"
              data-testid="cache-audio"
              onClick={() => {
                setOffline('מוריד…');
                void cacheAllAudio((d, t) => setOffline(`מוריד ${d}/${t}`)).then((ok) => setOffline(ok ? '✓ ההקלטות שמורות לשימוש בלי אינטרנט' : 'לא נתמך בדפדפן הזה'));
              }}
            >
              ⬇️ שמירת ההקלטות לשימוש בלי אינטרנט
            </button>
          )}
        </div>
        {offline && <p className="muted" data-testid="cache-audio-status">{offline}</p>}
        <p className="muted" data-testid="tts-status">
          {audio.recordings > 0
            ? `קול מוקלט טבעי: ${audio.recordings} הקלטות. טקסט בלי הקלטה מוקרא בקול המכשיר${status.hebrewVoice ? ` (${status.hebrewVoice})` : ''}.`
            : !status.supported
              ? 'הדפדפן לא תומך בהקראה. המשחקים עובדים גם בלי קול.'
              : status.hebrewVoice
                ? `קול עברי במכשיר: ${status.hebrewVoice}`
                : 'לא נמצא קול עברי במכשיר.'}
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
            רמות ניקוד: {VOWELS.map((v) => `${plain(v.name)} ${'★'.repeat(nikudLevel(progress.nikudXp[v.id]))}`).join(' · ')}
          </li>
        </ul>
        {!confirm ? (
          <button className="small-btn danger" onClick={() => setConfirm(true)} data-testid="reset">איפוס התקדמות</button>
        ) : (
          <div className="row">
            <span>בטוחים? כל הכוכבים והמדבקות יימחקו (הפרופיל וההגדרות נשמרים).</span>
            <button className="small-btn danger" onClick={() => { actions.resetProgress(); setConfirm(false); }} data-testid="reset-confirm">כן, לאפס</button>
            <button className="small-btn" onClick={() => setConfirm(false)}>ביטול</button>
          </div>
        )}
      </section>

      <section className="panel" data-testid="prizes-help">
        <h2>פרסים ומדבקות</h2>
        <p className="muted">הילד או הילדה אוספים כוכבים, ובכל {STARS_PER_STICKER} כוכבים נפתחת מדבקה חדשה. ההתקדמות מוצגת במסך הפרסים ועל כפתור הכוכבים בבית.</p>
        <ul className="muted">
          <li>סיום משחק: {STARS_PER_ROUND} כוכבים</li>
          <li>סיום סיפור: {STARS_PER_STORY} כוכבים</li>
          <li>תרגול כתיבת אות: כוכבים לפי איכות הקו</li>
        </ul>
        <p className="muted">
          יש {STICKERS.length} מדבקות. נפתחו {progress.stickers}. הבאה נפתחת ב־{stickerNeed(progress.stickers, STARS_PER_STICKER)} כוכבים (או שכל המדבקות כבר פתוחות).
        </p>
      </section>

      <section className="panel" data-testid="about">
        <h2>אודות</h2>
        <p className="muted">
          "לומדים עם לולו" – אפליקציה ללימוד קריאה וכתיבה בכיתה א׳: אותיות, ניקוד, {STORIES.length} סיפורים ו-{WORDS.length} מילים, משחקים ופרסים.
          בלי פרסומות, בלי איסוף מידע – הכול נשמר רק במכשיר הזה. הקול: הקלטות טבעיות (ElevenLabs), ובהיעדר הקלטה – קול המכשיר.
        </p>
      </section>
    </div>
  );
}
