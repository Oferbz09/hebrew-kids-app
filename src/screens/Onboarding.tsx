import { useState } from 'react';
import { Mascot } from '../components/Mascot';
import { MASCOT } from '../config';
import { actions, getState, type Gender } from '../state/store';
import { sfx } from '../audio/sfx';
import { speak } from '../audio/speech';
import { navigate } from '../lib/router';
import { charGirl, charBoy } from '../assets/art';

const GENDERS: { id: Gender; icon: string; label: string }[] = [
  { id: 'girl', icon: '👧', label: 'בַּת' },
  { id: 'boy', icon: '👦', label: 'בֵּן' },
  { id: 'neutral', icon: '🧒', label: 'בְּלִי מִין' },
];
const AGES = [5, 6, 7, 8, 9];

/**
 * First launch: a grown-up fills in the child's name, gender and age.
 * Gender picks the owl's phrasing (אַתְּ/אַתָּה, אַלּוּפָה/אַלּוּף); age sets the difficulty.
 * Everything is editable later in the parent settings.
 */
export function Onboarding({ edit = false, onDone }: { edit?: boolean; onDone?: () => void }) {
  const p = getState().profile;
  const [name, setName] = useState(p.name);
  const [gender, setGender] = useState<Gender | null>(edit ? p.gender : null);
  const [age, setAge] = useState<number | null>(edit ? p.age : null);
  const ready = gender !== null && age !== null;

  const finish = () => {
    if (!ready) return;
    sfx.win();
    actions.updateProfile({ name: name.trim().slice(0, 20), gender, age, onboarded: true });
    if (onDone) onDone();
    else {
      navigate('');
      void speak('שָׁלוֹם! אֲנִי ' + MASCOT.name + '!');
    }
  };

  return (
    <div className={edit ? 'onboarding embedded' : 'screen onboarding'} data-testid="onboarding">
      {!edit && (
        <div className="onboarding-hero">
          <Mascot mood="wave" size={150} text="שָׁלוֹם! נַכִּיר?" />
          <p className="muted">הגדרה קצרה להורים – אפשר לשנות אחר כך בהגדרות ⚙️</p>
        </div>
      )}
      <section className="panel">
        <h2>שם הילד/ה</h2>
        <input
          className="name-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="למשל: נוֹגָה"
          maxLength={20}
          data-testid="profile-name"
          dir="rtl"
        />
        <p className="muted">לא חובה. הינשופה תפנה לפעמים בשם. מומלץ לכתוב עם ניקוד.</p>
      </section>
      <section className="panel">
        <h2>פונים אל…</h2>
        <div className="choice-row">
          {GENDERS.map((x) => (
            <button
              key={x.id}
              className={`choice ${gender === x.id ? 'on' : ''}`}
              onClick={() => { sfx.tap(); setGender(x.id); }}
              aria-pressed={gender === x.id}
              data-testid={`gender-${x.id}`}
            >
              {x.id === 'girl' ? <img src={charGirl} className="choice-art" alt="" /> : x.id === 'boy' ? <img src={charBoy} className="choice-art" alt="" /> : <span className="choice-icon">{x.icon}</span>}
              <span className="nikud">{x.label}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>גיל</h2>
        <div className="choice-row">
          {AGES.map((a) => (
            <button
              key={a}
              className={`choice age ${age === a ? 'on' : ''}`}
              onClick={() => { sfx.tap(); setAge(a); }}
              aria-pressed={age === a}
              data-testid={`age-${a}`}
            >
              {a}
            </button>
          ))}
        </div>
        <p className="muted">הגיל קובע את רמת הקושי (אורך סבב, מהירות, מספר קלפים) ואורך הסיפורים המוצעים.</p>
      </section>
      <div className="row center">
        <button className="big-btn green" disabled={!ready} onClick={finish} data-testid="onboarding-done">
          {edit ? 'שמירה' : <span className="nikud">יוֹצְאִים לַדֶּרֶךְ! 🚀</span>}
        </button>
      </div>
    </div>
  );
}
